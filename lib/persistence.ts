import { neon } from "@neondatabase/serverless";
import { readState as readLocal, mutate as mutateLocal, seed, transition } from "./store";
import type { DemoState } from "./rescue";

function client() {
  return neon(process.env.DATABASE_URL!);
}

async function initialize() {
  const sql = client();
  await sql`CREATE TABLE IF NOT EXISTS rescue_shifts (id TEXT PRIMARY KEY, payload JSONB NOT NULL)`;
  return sql;
}

export async function readState(session = "default", tour?: DemoState["tour"]): Promise<DemoState> {
  if (!process.env.DATABASE_URL) {
    if (process.env.RENDER) throw new Error("DATABASE_URL is required on Render.");
    return readLocal(session, tour);
  }
  const sql = await initialize();
  const initial = JSON.stringify(seed(0, tour));
  await sql`INSERT INTO rescue_shifts (id, payload) VALUES (${session}, ${initial}::jsonb) ON CONFLICT DO NOTHING`;
  const rows = await sql`SELECT payload FROM rescue_shifts WHERE id = ${session}`;
  return rows[0].payload as DemoState;
}

export async function mutate(input: Record<string, unknown>, session = "default"): Promise<DemoState> {
  if (!process.env.DATABASE_URL) {
    if (process.env.RENDER) throw new Error("DATABASE_URL is required on Render.");
    return mutateLocal(input, session);
  }
  const current = await readState(session);
  const next = transition(current, input);
  const sql = client();
  // Atomic compare-and-swap: only one acceptance at a revision can commit.
  const updated = await sql`UPDATE rescue_shifts SET payload = ${JSON.stringify(next)}::jsonb WHERE id = ${session} AND (payload->>'revision')::integer = ${current.revision} RETURNING id`;
  if (!updated.length) throw new Error("This shift changed in another tab. The latest data has been loaded. Try again.");
  return next;
}

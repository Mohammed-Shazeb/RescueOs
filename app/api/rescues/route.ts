import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
import { mutate, readState } from "../../../lib/persistence";
import type { DemoState } from "../../../lib/rescue";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function session(request: Request) {
  const jar = await cookies();
  const existing = jar.get("rescue-demo")?.value;
  if (existing && /^[0-9a-f-]{36}$/.test(existing)) return existing;
  const id = randomUUID();
  jar.set("rescue-demo", id, {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30,
    secure: new URL(request.url).protocol === "https:" || request.headers.get("x-forwarded-proto") === "https",
  });
  return id;
}

export async function GET(request: Request) {
  const mode = new URL(request.url).searchParams.get("tour");
  const tour: DemoState["tour"] = mode === "recovery" || mode === "no-backup" ? mode : undefined;
  return Response.json(await readState(await session(request), tour), { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const protocol = request.headers.get("x-forwarded-proto")?.split(",")[0].trim() || new URL(request.url).protocol.slice(0, -1);
  const expectedOrigin = protocol + "://" + request.headers.get("host");
  const frontendOrigin = process.env.RESCUE_FRONTEND_ORIGIN;
  if (origin && origin !== expectedOrigin && origin !== frontendOrigin) {
    return Response.json({ error: "Use the demo from this site." }, { status: 403 });
  }
  let input;
  try { input = await request.json(); }
  catch { return Response.json({ error: "Invalid request." }, { status: 400 }); }
  if (!input || typeof input !== "object" || Array.isArray(input)) return Response.json({ error: "Invalid action." }, { status: 400 });
  try { return Response.json(await mutate(input, await session(request))); }
  catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unable to save the rescue." }, { status: 400 });
  }
}

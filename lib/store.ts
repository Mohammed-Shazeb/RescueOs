import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { expireOffers, eligibility, type DemoState, type Rescue, type Role } from "./rescue";

function event(state: DemoState, actor: string, text: string) {
  return { id: randomUUID(), at: state.now, recordedAt: new Date().toISOString(), actor, text };
}

export function seed(revision = 0, tour?: DemoState["tour"]): DemoState {
  const now = new Date();
  now.setSeconds(0, 0);
  const state: DemoState = {
    revision, tour, now: now.toISOString(), rescues: [],
    volunteers: [
      { id: "maya", name: "Maya Chen", minutes: 6, capacity: 60, available: true },
      { id: "jordan", name: "Jordan Lee", minutes: 8, capacity: 50, available: true },
      { id: "priya", name: "Priya Shah", minutes: 32, capacity: 50, available: true },
    ],
  };
  state.rescues.push({
    id: randomUUID(), location: "Maple Cafeteria", quantity: 40,
    deadline: new Date(now.getTime() + 25 * 60000).toISOString(),
    destination: "Oak Street Pantry", notes: "Two insulated carriers. Keep meals upright. Collect at the east service entrance.",
    phase: "listed", volunteerId: null, canceledBy: [],
    events: [event(state, "donor", "Listed 40 surplus meals at Maple Cafeteria.")],
  });
  if (tour) state.rescues = [];
  if (tour === "no-backup") state.volunteers.find(person => person.id === "jordan")!.available = false;
  return state;
}

function database(session: string, tour?: DemoState["tour"]) {
  const directory = process.env.RESCUE_DATA_DIR || path.join(process.cwd(), "data");
  mkdirSync(directory, { recursive: true });
  const db = new DatabaseSync(path.join(directory, "rescue.sqlite"));
  db.exec("PRAGMA busy_timeout = 5000; CREATE TABLE IF NOT EXISTS demo (id INTEGER PRIMARY KEY CHECK(id=1), payload TEXT NOT NULL)");
  db.prepare("INSERT OR IGNORE INTO demo VALUES (1, ?)").run(JSON.stringify(seed()));
  db.exec("CREATE TABLE IF NOT EXISTS shifts (id TEXT PRIMARY KEY, payload TEXT NOT NULL)");
  const initial = session === "default" ? (db.prepare("SELECT payload FROM demo WHERE id=1").get() as { payload: string }).payload : JSON.stringify(seed(0, tour));
  db.prepare("INSERT OR IGNORE INTO shifts VALUES (?, ?)").run(session, initial);
  return db;
}

export function readState(session = "default", tour?: DemoState["tour"]): DemoState {
  const db = database(session, tour);
  try {
    return JSON.parse((db.prepare("SELECT payload FROM shifts WHERE id=?").get(session) as { payload: string }).payload);
  } finally { db.close(); }
}

function textField(value: unknown, label: string) {
  if (typeof value !== "string" || !value.trim() || value.length > 1000) throw new Error(label + " is required and must be under 1,000 characters.");
  return value.trim();
}

function deadlineField(value: unknown, state: DemoState) {
  const date = new Date(textField(value, "Pickup deadline"));
  if (!Number.isFinite(date.getTime()) || date.getTime() <= Date.parse(state.now)) throw new Error("Choose a pickup deadline after the demo clock.");
  return date.toISOString();
}

export function mutate(input: Record<string, unknown>, session = "default"): DemoState {
  const db = database(session);
  try {
    db.exec("BEGIN IMMEDIATE");
    const current: DemoState = JSON.parse((db.prepare("SELECT payload FROM shifts WHERE id=?").get(session) as { payload: string }).payload);
    const state = transition(current, input);
    db.prepare("UPDATE shifts SET payload=? WHERE id=?").run(JSON.stringify(state), session);
    db.exec("COMMIT");
    return state;
  } catch (error) {
    if (db.isTransaction) db.exec("ROLLBACK");
    throw error;
  } finally { db.close(); }
}

export function transition(current: DemoState, input: Record<string, unknown>): DemoState {
    let state = structuredClone(current);
    if (input.revision !== state.revision) throw new Error("This shift changed in another tab. The latest data has been loaded. Try again.");
    const role = input.role as Role;
    const action = input.action;
    if (!["donor", "volunteer", "coordinator"].includes(role)) throw new Error("Select a demo role.");
    const coordinatorActions = ["start", "reset", "advance", "availability", "offer", "extend", "contact"];
    if (coordinatorActions.includes(String(action)) && role !== "coordinator") throw new Error("Switch to coordinator for this action.");
    if (action === "start") {
      if (input.scenario !== "recovery" && input.scenario !== "no-backup") throw new Error("Choose a demo outcome.");
      state = seed(state.revision, input.scenario);
    } else if (action === "reset") {
      state = seed(state.revision, state.tour);
    } else if (action === "advance") {
      state.now = new Date(Date.parse(state.now) + 5 * 60000).toISOString();
      expireOffers(state);
      for (const item of state.rescues.filter(item => item.phase !== "delivered")) item.events.push(event(state, role, "Advanced the demo clock by 5 minutes."));
    } else if (action === "availability") {
      const person = state.volunteers.find(person => person.id === input.volunteerId);
      if (!person || typeof input.available !== "boolean") throw new Error("Choose a volunteer and availability.");
      person.available = input.available;
      expireOffers(state);
      for (const item of state.rescues.filter(item => item.phase !== "delivered")) item.events.push(event(state, role, person.name + (person.available ? " is available for backup." : " is unavailable for backup.")));
    } else if (action === "create") {
      if (role !== "donor") throw new Error("Switch to donor to create a listing.");
      if (!Number.isInteger(input.quantity) || Number(input.quantity) < 1 || Number(input.quantity) > 1000) throw new Error("Enter a whole meal quantity between 1 and 1,000.");
      const item: Rescue = {
        id: randomUUID(), quantity: Number(input.quantity), location: textField(input.location, "Pickup location"),
        destination: textField(input.destination, "Destination"), deadline: deadlineField(input.deadline, state),
        notes: textField(input.notes, "Handling notes"), phase: "listed", volunteerId: null, canceledBy: [], events: [],
      };
      item.events.push(event(state, role, "Listed " + item.quantity + " surplus meals at " + item.location + "."));
      state.rescues.unshift(item);
    } else {
      const item = state.rescues.find(item => item.id === input.rescueId);
      if (!item) throw new Error("This rescue no longer exists.");
      const person = state.volunteers.find(person => person.id === input.volunteerId);
      const waiting = ["listed", "offered"].includes(item.phase);
      if (action === "offer") {
        if (!waiting || !person) throw new Error("This pickup cannot be reassigned.");
        const reason = eligibility(state, item, person);
        if (reason) throw new Error(reason);
        item.offerExpiresAt = new Date(Math.min(Date.parse(state.now) + 5 * 60000, Date.parse(item.deadline))).toISOString();
        item.phase = "offered";
        item.volunteerId = person.id;
        item.events.push(event(state, role, "Suggested " + person.name + ". Awaiting volunteer acceptance."));
      } else if (["accept", "decline", "cancel", "pickup", "deliver"].includes(String(action))) {
        if (role !== "volunteer" || !person || item.volunteerId !== person.id) throw new Error("Only the assigned volunteer can perform this action.");
        if (action === "accept") {
          if (item.offerExpiresAt && Date.parse(item.offerExpiresAt) <= Date.parse(state.now)) throw new Error("This offer expired.");
          if (item.phase !== "offered") throw new Error("This offer is no longer awaiting acceptance.");
          const reason = eligibility(state, item, person);
          if (reason) throw new Error(reason);
          item.phase = "accepted";
          item.events.push(event(state, person.name, "Accepted the pickup" + (item.canceledBy.length ? ". Rescue back on track." : ".")));
        } else if (action === "decline") {
          if (item.phase !== "offered") throw new Error("Only pending offers can be declined.");
          item.phase = "listed"; item.volunteerId = null; delete item.offerExpiresAt;
          item.canceledBy.push(person.id);
          item.events.push(event(state, person.name, "Declined the offer. Another eligible volunteer can be offered the pickup."));
        } else if (action === "cancel") {
          if (!["offered", "accepted"].includes(item.phase)) throw new Error("Cancellation is only available before pickup.");
          const reason = textField(input.reason, "Cancellation reason");
          item.phase = "listed";
          item.canceledBy.push(person.id);
          item.volunteerId = null;
          const remaining = Math.max(0, Math.ceil((Date.parse(item.deadline) - Date.parse(state.now)) / 60000));
          item.events.push(event(state, person.name, "Canceled with " + remaining + " minutes left. " + reason));
        } else if (action === "pickup") {
          if (item.phase !== "accepted" || Date.parse(state.now) >= Date.parse(item.deadline)) throw new Error("Pickup requires acceptance and an open pickup window.");
          item.phase = "picked-up";
          item.events.push(event(state, person.name, "Confirmed pickup of " + item.quantity + " meals."));
        } else {
          if (item.phase !== "picked-up") throw new Error("Confirm pickup before confirming delivery.");
          item.phase = "delivered";
          item.events.push(event(state, person.name, "Confirmed delivery to " + item.destination + "."));
        }
      } else if (action === "extend") {
        if (input.confirmed !== true) throw new Error("Confirm the donor agreed to the extension.");
        if (["picked-up", "delivered"].includes(item.phase)) throw new Error("The food has already been collected.");
        item.deadline = deadlineField(input.deadline, state);
        item.events.push(event(state, role, "Recorded donor-approved pickup deadline extension to " + item.deadline + "."));
      } else if (action === "contact") {
        if (["picked-up", "delivered"].includes(item.phase)) throw new Error("The food has already been collected.");
        item.events.push(event(state, role, "Coordinator follow-up needed. Contact the donor to arrange a later pickup deadline."));
      } else throw new Error("Unknown action.");
    }
    state.revision++;
    return state;
}


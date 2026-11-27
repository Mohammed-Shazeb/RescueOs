export type Role = "donor" | "volunteer" | "coordinator";
export type RescueEvent = { id: string; at: string; recordedAt: string; actor: string; text: string };
export type Volunteer = { id: string; name: string; minutes: number; capacity: number; available: boolean };
export type Rescue = {
  offerExpiresAt?: string; id: string; location: string; quantity: number; deadline: string; destination: string; notes: string;
  phase: "listed" | "offered" | "accepted" | "picked-up" | "delivered";
  volunteerId: string | null; canceledBy: string[]; events: RescueEvent[];
};
export type DemoState = { revision: number; now: string; rescues: Rescue[]; volunteers: Volunteer[]; tour?: "recovery" | "no-backup" };

export function eligibility(state: DemoState, rescue: Rescue, person: Volunteer): string | null {
  if (!person.available) return "Unavailable this shift";
  if (rescue.canceledBy.includes(person.id)) return "Canceled this rescue";
  if (state.rescues.some(item => item.id !== rescue.id && item.volunteerId === person.id && item.phase !== "delivered" && (item.phase === "picked-up" || Date.parse(item.deadline) > Date.parse(state.now)))) return "Committed to another pickup";
  if (person.capacity < rescue.quantity) return "Meal capacity exceeded";
  if (Date.parse(state.now) + person.minutes * 60000 >= Date.parse(rescue.deadline)) return "Cannot arrive before deadline";
  return null;
}

export function rescueStatus(state: DemoState, rescue: Rescue) {
  if (rescue.phase === "delivered") return "Delivered";
  if (rescue.phase === "picked-up") return "In transit";
  if (Date.parse(rescue.deadline) <= Date.parse(state.now)) return "Needs attention";
  if (rescue.phase === "accepted") return rescue.canceledBy.length ? "Back on track" : "Accepted";
  if (rescue.canceledBy.length) {
    return state.volunteers.some(person => !eligibility(state, rescue, person)) ? "At risk" : "Needs attention";
  }
  return rescue.phase === "offered" ? "Awaiting acceptance" : "Ready to assign";
}

export function minutesLeft(state: DemoState, rescue: Rescue) {
  return Math.max(0, Math.ceil((Date.parse(rescue.deadline) - Date.parse(state.now)) / 60000));
}

export function localInput(iso: string) {
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export function rankedBackups(state: DemoState, rescue: Rescue) {
  return state.volunteers.filter(person => !eligibility(state, rescue, person))
    .sort((a, b) => a.minutes - b.minutes || b.capacity - a.capacity || a.id.localeCompare(b.id))
    .map(person => ({ ...person, reason: person.minutes + " min arrival · " + (person.capacity - rescue.quantity) + " meals spare capacity" }));
}

export function expireOffers(state: DemoState) {
  for (const rescue of state.rescues) {
    if (rescue.phase !== "offered" || !rescue.offerExpiresAt || Date.parse(rescue.offerExpiresAt) > Date.parse(state.now)) continue;
    rescue.events.push({ id: crypto.randomUUID(), at: state.now, recordedAt: new Date().toISOString(), actor: "system", text: "Offer expired without acceptance. Coordinator can offer another eligible volunteer." });
    rescue.phase = "listed";
    rescue.volunteerId = null;
    delete rescue.offerExpiresAt;
  }
}

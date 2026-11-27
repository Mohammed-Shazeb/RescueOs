import { rescueStatus, type DemoState, type Role } from "./rescue";

export type GuideStep = { number: number; title: string; instruction: string; role: Role; actor: string; candidate: string; target: string };

export function guideStep(state: DemoState): GuideStep | null {
  if (!state.tour) return null;
  const item = state.rescues[0];
  const base = { role: "coordinator" as Role, actor: "maya", candidate: "maya", target: "rescue-title" };
  if (!item) return { ...base, number: 1, role: "donor", title: "List 40 surplus meals", instruction: "The cafeteria’s sample form is filled in. Choose Create food listing to publish it.", target: "create-title" };
  if (rescueStatus(state, item) === "Needs attention") return { ...base, number: 5, title: "No backup can arrive in time", instruction: "This is the no-backup outcome. No delivery is counted. Choose Resolve pickup window to record a donor-agreed extension, or replay either story.", target: "rescue-title" };
  if (item.phase === "delivered") return { ...base, number: 9, title: "Delivery confirmed", instruction: "The impact dashboard now counts this completed simulation. Review the event history or replay the no-backup story.", target: "impact" };
  if (item.phase === "picked-up") return { ...base, number: 8, role: "volunteer", actor: item.volunteerId || "jordan", title: "Confirm delivery", instruction: "The food is in transit. Choose Confirm delivery after the simulated handoff to Oak Street Pantry.", target: "volunteer-actions" };
  const backup = item.canceledBy.length > 0;
  if (item.phase === "accepted") return backup
    ? { ...base, number: 7, role: "volunteer", actor: item.volunteerId || "jordan", title: "Confirm pickup", instruction: "The backup accepted, so this rescue is Back on track. Choose Confirm pickup to collect the meals.", target: "volunteer-actions" }
    : { ...base, number: 4, role: "volunteer", actor: item.volunteerId || "maya", title: "A volunteer cancels", instruction: "Maya has a punctured tire with 25 minutes left. A sample reason is filled in. Choose Cancel pickup and watch the status change.", target: "volunteer-actions" };
  if (item.phase === "offered") return { ...base, number: backup ? 6 : 3, role: "volunteer", actor: item.volunteerId || "maya", title: backup ? "Backup accepts" : "Volunteer accepts", instruction: backup ? "The suggestion alone keeps this rescue At risk. Choose Accept pickup as the backup to restore coverage." : "You are now Maya. Choose Accept pickup to take responsibility for the cafeteria handoff.", target: "volunteer-actions" };
  return { ...base, number: backup ? 5 : 2, candidate: backup ? "jordan" : "maya", title: backup ? "Offer an eligible backup" : "Assign the first volunteer", instruction: backup ? "Jordan is 8 minutes away with room for 50 meals. Choose Suggest replacement. Priya cannot arrive before the deadline." : "Maya is selected and can carry all 40 meals. Choose Assign volunteer. She still needs to accept.", target: "assignment-area" };
}

export function demoImpact(state: DemoState) {
  const completed = state.rescues.filter(item => item.phase === "delivered"
    && item.events.some(event => event.text.startsWith("Confirmed pickup of "))
    && item.events.some(event => event.text.startsWith("Confirmed delivery to ")));
  return { meals: completed.reduce((total, item) => total + item.quantity, 0), deliveries: completed.length, recoveries: completed.filter(item => item.canceledBy.length > 0).length };
}

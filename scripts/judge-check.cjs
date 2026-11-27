const assert = require("node:assert/strict");
const fs = require("node:fs");
const { readState, mutate } = require("../.playwright-cli/rules/store.js");
const { guideStep, demoImpact } = require("../.playwright-cli/rules/demo-guide.js");
const { rescueStatus } = require("../.playwright-cli/rules/rescue.js");
fs.mkdirSync(".playwright-cli/judge-data", { recursive: true });
process.chdir(".playwright-cli/judge-data");
process.env.RESCUE_DATA_DIR = require("node:path").join(process.cwd(), "data");

let state = readState("judge-a", "recovery");
function act(action, values = {}, role = "coordinator") {
  state = mutate({ revision: state.revision, rescueId: state.rescues[0]?.id, role, action, ...values }, "judge-a");
}
act("start", { scenario: "recovery" });
assert.equal(guideStep(state).number, 1);
assert.equal(state.rescues.length, 0);
act("create", { quantity: 40, location: "Maple Cafeteria", destination: "Oak Street Pantry", deadline: new Date(Date.parse(state.now) + 25 * 60000).toISOString(), notes: "Insulated carriers." }, "donor");
assert.equal(guideStep(state).number, 2);
act("offer", { volunteerId: "maya" });
act("accept", { volunteerId: "maya" }, "volunteer");
act("cancel", { volunteerId: "maya", reason: "Bike puncture." }, "volunteer");
assert.equal(guideStep(state).number, 5);
assert.equal(rescueStatus(state, state.rescues[0]), "At risk");
act("offer", { volunteerId: "jordan" });
assert.deepEqual(demoImpact(state), { meals: 0, deliveries: 0, recoveries: 0 });
const beforeAccept = state.revision;
act("accept", { volunteerId: "jordan" }, "volunteer");
assert.throws(() => mutate({ revision: beforeAccept, role: "volunteer", action: "accept", volunteerId: "maya", rescueId: state.rescues[0].id }, "judge-a"));
assert.equal(demoImpact(state).meals, 0);
act("pickup", { volunteerId: "jordan" }, "volunteer");
assert.equal(demoImpact(state).meals, 0);
act("deliver", { volunteerId: "jordan" }, "volunteer");
assert.deepEqual(demoImpact(state), { meals: 40, deliveries: 1, recoveries: 1 });
const other = readState("judge-b", "no-backup");
assert.equal(other.rescues.length, 0);
assert.equal(other.volunteers.find(person => person.id === "jordan").available, false);
assert.equal(readState("judge-a").rescues[0].phase, "delivered");
act("start", { scenario: "no-backup" });
assert.equal(demoImpact(state).meals, 0);
act("create", { quantity: 40, location: "Maple Cafeteria", destination: "Pantry", deadline: new Date(Date.parse(state.now) + 25 * 60000).toISOString(), notes: "Keep upright." }, "donor");
act("offer", { volunteerId: "maya" });
act("accept", { volunteerId: "maya" }, "volunteer");
act("cancel", { volunteerId: "maya", reason: "Puncture." }, "volunteer");
assert.equal(rescueStatus(state, state.rescues[0]), "Needs attention");
assert.equal(guideStep(state).role, "coordinator");
assert.equal(demoImpact(state).meals, 0);
console.log("PASS guided recovery, no-backup, competing acceptance, verified impact, replay, persistence and session isolation.");


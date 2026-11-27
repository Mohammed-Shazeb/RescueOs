const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const { mutate, readState } = require("../.playwright-cli/rules/store.js");
const { rescueStatus, rankedBackups } = require("../.playwright-cli/rules/rescue.js");
fs.mkdirSync(".playwright-cli/test-data", {recursive:true});
process.chdir(".playwright-cli/test-data");
process.env.RESCUE_DATA_DIR = path.join(process.cwd(), "data");
let state = readState();
function act(action, extra={}, role="coordinator") {
 state = mutate({ revision: state.revision, rescueId: state.rescues[0].id, action, role, ...extra });
}
function canceled() {
 act("reset"); act("offer",{volunteerId:"maya"});
 act("accept",{volunteerId:"maya"},"volunteer");
 act("cancel",{volunteerId:"maya",reason:"Bike puncture"},"volunteer");
 assert.equal(rescueStatus(state,state.rescues[0]),"At risk");
 assert.match(state.rescues[0].events.at(-1).text,/25 minutes/);
}
canceled();
assert.equal(rankedBackups(state,state.rescues[0])[0].id,"jordan");
act("offer",{volunteerId:"jordan"});
assert.equal(rescueStatus(state,state.rescues[0]),"At risk");
act("accept",{volunteerId:"jordan"},"volunteer");
assert.equal(rescueStatus(state,state.rescues[0]),"Back on track");
canceled();act("availability",{volunteerId:"jordan",available:false});
assert.equal(rescueStatus(state,state.rescues[0]),"Needs attention");
canceled();act("offer",{volunteerId:"jordan"});act("advance");
assert.equal(state.rescues[0].phase,"listed");
assert.match(state.rescues[0].events.map(e=>e.text).join(" "),/Offer expired/);
act("offer",{volunteerId:"jordan"});
const revision=state.revision;
act("accept",{volunteerId:"jordan"},"volunteer");
assert.throws(()=>mutate({revision,rescueId:state.rescues[0].id,action:"accept",role:"volunteer",volunteerId:"priya"}));
assert.equal(readState().rescues[0].volunteerId,"jordan");
canceled();act("offer",{volunteerId:"jordan"});
act("decline",{volunteerId:"jordan"},"volunteer");
assert.equal(state.rescues[0].volunteerId,null);
for(let i=0;i<5;i++)act("advance");
assert.equal(rescueStatus(state,state.rescues[0]),"Needs attention");
console.log("Passed cancellation, ranking, no eligible backup, offer expiry, competing acceptance, decline, and deadline tests.");



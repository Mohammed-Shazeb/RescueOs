# RescueOS demo script

Target duration is about 2 minutes 40 seconds, including clicks. This script follows the publicly verified simulation at https://rescueos-one.vercel.app/. Open it before recording and wait for the backend to wake. Allow extra time for network responses. Before presenting, open the landing page in a fresh browser session, or choose Replay recovery story. Use Show next action whenever a control is below the fold. The guide selects the next demo role automatically.

**0:00–0:20.** Show the landing page and choose Try the demo.

“RescueOS helps a campus food rescue coordinator recover a pickup when a volunteer cancels. Everything you’ll see is visibly marked as a simulation. This story starts with 40 surplus meals at Maple Cafeteria.”

**0:20–0:40.** Choose Show next action, then Create food listing. Choose Assign volunteer.

“The donor form includes the meals, location, deadline, pantry destination and handling notes. Maya is available, has room for all 40 meals and can arrive in six minutes. The coordinator offers her the pickup.”

**0:40–1:00.** Choose Accept pickup as Maya, then Cancel pickup with the prefilled puncture reason.

“Maya accepts, then gets a punctured tire. There are still 25 demo minutes left because the simulation clock pauses between steps. The rescue is now At risk, and the event history records what happened.”

**1:00–1:25.** Choose Suggest replacement, pause to show At risk, then choose Accept pickup as Jordan.

“Jordan is eight minutes away and has capacity for 50 meals, leaving ten spare. Priya needs 32 minutes and cannot arrive in time. This is a deterministic rules engine. Suggesting Jordan does not restore coverage. Only his acceptance changes the rescue to Back on track.”

**1:25–1:50.** Choose Confirm pickup, then Confirm delivery. Choose Show next action to focus the impact dashboard.

“Pickup moves the rescue into transit. Delivery completes the handoff. The dashboard now shows 40 simulated meals delivered, one confirmed demo delivery and one completed recovery. It counted zero delivered meals before that confirmation.”

**1:50–2:25.** Choose Replay no-backup story. Repeat Create food listing, Assign volunteer, Accept pickup and Cancel pickup.

“In this replay, Jordan is unavailable. Maya has canceled and Priya is too far away. RescueOS shows Needs attention, with a coordinator action to resolve the pickup window. The impact total stays at zero. A coordinator can record a later deadline only after the donor agrees.”

**2:25–2:40.** Point to event history and the simulation label.

“Each browser gets its own saved sample shift, so one judge’s reset doesn’t erase another’s progress. Atomic database revision checks protect updates and the event record. The current demo uses simulated identities and travel times. It has no live routing, notifications or verified real-world meal savings.”

If asked about hosting: “The frontend runs on Vercel, the API on Render Free, and persistent data in Neon Postgres. Both cancellation outcomes passed public desktop and mobile browser tests. The free backend can be slow after inactivity.”


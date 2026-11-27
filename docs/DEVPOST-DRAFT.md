# RescueOS — Devpost draft

Submission status is a locally verified demo with deployment preparation complete. Public deployment is deferred for local testing. Public URL verification and source repository publication are pending. Replace the two pending fields below only with verified links.

Demo link is pending public deployment. The local preview is http://127.0.0.1:3000 and is accessible only on the machine running RescueOS.

Source code link is pending repository publication. Source files and setup instructions are in the RescueOS project folder.

RescueOS helps campus food rescue coordinators recover time-sensitive pickups after a volunteer cancels. A cafeteria can have food ready and a pantry waiting, yet lose the handoff because its assigned volunteer can no longer collect it. The project focuses on that gap between a cancellation and a confirmed replacement.

The product serves campus dining donors, volunteer drivers and coordinators. Donors list quantity, pickup location, deadline, destination and handling notes. Coordinators offer the rescue to an available volunteer. Volunteers accept, cancel with a reason, confirm pickup and confirm delivery. A guided judge simulation selects the relevant demo role at each stage, so a first-time visitor can follow the story.

The tested recovery story starts with 40 simulated surplus meals. Maya accepts and cancels with 25 demo minutes left. Jordan can carry 50 meals and arrive in eight minutes. The rescue remains At risk while he is only suggested, then becomes Back on track after he accepts. Pickup and delivery confirmations complete the story. The impact dashboard counts 40 simulated meals delivered, one demo delivery and one completed demo recovery only after both confirmation events exist.

The no-backup replay makes Jordan unavailable. Maya has canceled and Priya’s 32-minute travel time exceeds the pickup window. The rescue becomes Needs attention and contributes zero delivered meals. The coordinator can record a donor-agreed deadline extension. These are simulation results, not claims of real meals recovered.

Matching is deterministic TypeScript. Volunteers must be available, carry the full quantity, arrive strictly before the deadline, have no overlapping active commitment and have no previous cancellation or decline on that rescue. Eligible backups rank by arrival time, then spare capacity, then stable ID. The UI explains the specific travel and capacity reason for each suggestion. Matching needs no AI API key.

Offers expire after five demo minutes or at the pickup deadline. Declines and expired offers release the pending assignment. SQLite transactions and revision checks reject stale or competing actions, and only the current eligible offeree can accept. The event history stores simulated event times and actual save timestamps.

The implementation uses Next.js App Router, TypeScript, Tailwind CSS and Node’s built-in SQLite module. An opaque HttpOnly cookie selects a separate persistent shift for each browser. Replay affects only that shift. The warm paper palette, deep green, restrained amber urgency and locally served fonts carry across the landing page and application.

Local production testing covered the complete recovery and no-backup stories at desktop and mobile sizes, reload persistence, session isolation, deadline-extension recovery, impact accounting, keyboard focus and reduced motion. Automated rule checks also cover expiration, decline, deadline expiry and competing acceptance. Public verification has not yet run.

The prepared hosting configuration uses one Node.js service and a persistent disk for SQLite. Current limitations include demo identities, a paused clock, fixed sample travel times and capacities, and a single server instance. There is no live GPS, notification delivery, donor messaging, recipient validation or food-safety certification. Delivery is self-confirmed within the simulation. The public demo requires additional operational controls before real campus use.

Built with Next.js, React, TypeScript, Tailwind CSS, SQLite, Manrope, Newsreader and Lucide icons. The landing hero image was generated with an image generation tool. The matching engine uses explicit rules.


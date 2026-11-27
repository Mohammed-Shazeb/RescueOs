# RescueOS

Campus food rescue with a resettable, guided judge simulation. Built with Next.js App Router, TypeScript and Tailwind CSS. Hosted persistence uses Neon Postgres; local development uses SQLite.

[Live app](https://rescueos-one.vercel.app/) · [Guided demo](https://rescueos-one.vercel.app/demo?tour=recovery) · [Source](https://github.com/Mohammed-Shazeb/ClashDoctor) Every meal count shown in this demo is simulated.

## Run

Use Node.js 24. Node.js 22.13+ supports the required built-in node:sqlite module, but validation used Node.js 24.15.0.

~~~sh
npm ci
npm run dev
~~~

Open http://localhost:3000 and choose **Try the demo**. No API key, login, database account, or manual seed command is required. The guide opens a prefilled 40-meal donor form and selects the next demo role as the saved story progresses.

For a production start, stop the development server, then run

~~~sh
npm run build
npm run start -- --hostname 0.0.0.0 --port 3000
~~~

## Judge stories

The guide covers listing, initial assignment, acceptance, cancellation with 25 minutes left, a backup offer, backup acceptance, pickup, and delivery. The normal form and workflow buttons perform each action. **Show next action** focuses and scrolls to the relevant part of the screen.

**Replay recovery story** starts an empty sample shift with a prefilled 40-meal listing form. **Replay no-backup story** runs the same initial story with Jordan unavailable. Maya cancels and Priya needs 32 minutes to travel, so the 25-minute pickup window has no eligible backup. The result is **Needs attention**. Resolve pickup window lets a coordinator record a donor-agreed extension. This action records an agreement within the simulation and does not contact anyone.

Each browser receives an opaque HttpOnly, SameSite cookie identifying its own saved shift. Hosted shifts persist in Neon independently of Render's filesystem; local shifts persist in SQLite when the database file is retained. A replay resets only that browser's sample data. The cookie lasts 30 days. Clearing cookies or using another browser starts a separate simulation. The guide resumes the saved story on return.

## Impact

The impact dashboard counts a rescue only after both pickup and delivery confirmation events exist and its phase is Delivered. A completed 40-meal recovery produces 40 simulated meals delivered, one confirmed demo delivery and one completed demo recovery. Listings, suggestions, acceptance and pickup alone produce zero delivered meals. The no-backup outcome also produces zero. No real-world meals saved, carbon savings or campus adoption are claimed.

## Matching and consistency

Rules live in lib/rescue.ts. A volunteer must be available, carry the full meal quantity, arrive strictly before the deadline, have no overlapping active commitment, and have no previous cancellation or decline on the same rescue.

Eligible backups rank by earliest arrival, then greatest spare meal capacity, then stable volunteer ID. Suggestions include specific travel and spare-capacity reasons.

The scheduling model has no separate start time or delivery-duration estimate. A pending or accepted rescue reserves a volunteer from the current demo clock through its pickup deadline. In-transit commitments last until delivery. Expired pickup windows release scheduling reservations. Travel times and capacities are sample inputs, not live routing estimates.

Offers last five demo minutes, capped by the pickup deadline. The clock is paused between actions. Advance 5 min exercises expiration. Declines and expired offers release the assignment and record an event. A replacement offer keeps the rescue At risk. Only the currently offered, still-eligible volunteer can accept and restore Back on track. Deadline expiry produces Needs attention.

Hosted Postgres uses atomic compare-and-swap on the saved revision, so only one competing update can commit. Local SQLite uses transactions and the same revision checks. A stale client loads the latest shift before retrying. Events retain both simulated times and actual save timestamps.

## Validation

~~~sh
npm run typecheck
npm run test:matching
npm run test:judge
npm run build
~~~

The matching tests cover ranking, cancellation, no eligible backup, offer expiry, decline, competing acceptance and deadline expiry. Judge tests cover guided progression, replay, confirmed impact, persistence and isolation between sessions. Test databases live under ignored .playwright-cli directories.

scripts/judge-browser.js is a Playwright CLI function for the full desktop and mobile UI test. Navigate the test browser to the desired local or public origin first, then run it. It exercises both stories at 1440px and 375px, including extension recovery, reload, session isolation, focus and reduced motion. It resets only the test browser's sample shift. The exact local commands and outcomes are in docs/VALIDATION.md.

## Storage and hosting

SQLite lives at data/rescue.sqlite unless RESCUE_DATA_DIR points to another writable directory. The directory must be on persistent storage in production. Keep the complete SQLite database and its journals together. Runtime schema creation preserves older default demo data while adding per-browser shift rows.

The public app uses Vercel for the frontend, Render Free for the API and Neon Postgres for persistent storage. render.yaml defines a free Node service without a disk. DATABASE_URL is required privately on Render; missing database configuration fails rather than silently using temporary storage. /api/health checks database access.

Vercel forwards /api/* using RESCUE_BACKEND_URL. Render permits the production origin via RESCUE_FRONTEND_ORIGIN. Render Free can sleep while idle, so the first request may be slow. Both public demo stories passed at 1440px and 375px on November 27, 2026. See docs/DEPLOYMENT.md.

## Current limits

Demo roles are simulated identities, not production user authentication or campus authorization. Visitors should enter only demonstration content. Demo sessions are isolated by cookies, but this is not a hardened multi-tenant service. There is no automated abuse control or expired-session data cleanup.

The clock is simulated and paused. Arrival times, capacities, meals and locations are sample data. There is no live GPS, volunteer notification, donor messaging, food-safety certification, recipient confirmation or real impact verification. Pickup and delivery are self-confirmed within the simulation. No production campus system is connected.

## Design

Newsreader is reserved for the editorial landing hero. Manrope app headings and controls are served locally through Fontsource. The interface uses 16px body and input text, 36px desktop page headings, and labels of at least 12px. Impact appears before the expandable event history. Typography, colors, controls and responsive layouts are in app/globals.css. The editorial hero image is AI-generated and stored at public/food-handoff.webp with its generation prompt at public/food-handoff.prompt.txt. Matching is deterministic TypeScript and uses no AI model or API key.

Demo script, deployment requirements and the submission draft are in docs/.


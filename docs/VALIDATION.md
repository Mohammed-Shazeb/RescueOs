# Validation report

## Public deployment — November 27, 2026

Origin: https://rescueos-one.vercel.app/. Frontend: Vercel. API: Render Free. Storage: Neon Postgres.

Passed: npm run typecheck, npm run test:matching and npm run test:judge. Matching checks cover ranking, cancellation, no eligible backup, offer expiry, competing acceptance, decline and deadline expiry. These rule tests use local SQLite. The production webpack build passed before deployment; Vercel reported READY and Render reported live.

curl.exe -s https://rescueos-one.vercel.app/api/health returned {"status":"ok"}.

Public browser commands (PowerShell, project root):

~~~powershell
& 'C:/Users/ASUS/.codex/skills/playwright-cli/runtime/playwright-cli.cmd' open https://rescueos-one.vercel.app
& 'C:/Users/ASUS/.codex/skills/playwright-cli/runtime/playwright-cli.cmd' run-code --filename=E:/Rescue-Os/scripts/judge-browser.js
& 'C:/Users/ASUS/.codex/skills/playwright-cli/runtime/playwright-cli.cmd' close
~~~

Results: recovery, no-backup, donor extension, replay, reload, session isolation, verified impact, keyboard focus and reduced motion passed at both 1440px and 375px. No horizontal overflow or page/console errors were reported. Suggestions remained At risk; acceptance restored Back on track. Delivery produced 40 simulated meals / 1 delivery / 1 recovery; no-backup produced Needs attention and zero delivered meals.

Limits: hosted concurrency stress testing, a controlled hosted restart test, a full accessibility audit and hackathon-specific eligibility checks have not run. All meal counts and identities are simulated.

## Historical local validation

Validated November 13, 2026 in Asia/Calcutta. The following historical local results predate deployment; current public results are above.

| Exact command | Outcome |
| --- | --- |
| node -v | v24.15.0 |
| npm ci --offline --no-audit --no-fund --cache .npm-cache | Passed. Installed 50 locked packages from local cache. |
| npm run typecheck | Passed after correcting an initially missing JSX fragment closing tag. |
| npm run test:matching | Passed ranking, cancellation, no eligible backup, offer expiry, decline, competing acceptance and deadline tests. |
| npm run test:judge | Passed guided recovery, no-backup, competing acceptance, confirmed impact, replay, persistence and session isolation. |
| npm run build | Passed. Generated pages and Node routes for rescues and health. |

The exact PowerShell production start command was

~~~powershell
$env:RESCUE_DATA_DIR = 'E:/Rescue-Os/.playwright-cli/clean-start-20261113'; npm run start -- --hostname 127.0.0.1 --port 3000
~~~

The server started successfully at http://127.0.0.1:3000. It was stopped and restarted against that directory for persistence checks. The final process remains running for user testing. The directory began fresh for this validation and now holds only test simulations. Existing data/ records were preserved. A normal start uses data/ unless RESCUE_DATA_DIR is set.

The exact browser commands were

~~~powershell
& 'C:/Users/ASUS/.codex/skills/playwright-cli/runtime/playwright-cli.cmd' open about:blank
& 'C:/Users/ASUS/.codex/skills/playwright-cli/runtime/playwright-cli.cmd' run-code --filename=E:/Rescue-Os/scripts/judge-browser.js
& 'C:/Users/ASUS/.codex/skills/playwright-cli/runtime/playwright-cli.cmd' run-code --filename=E:/Rescue-Os/scripts/restart-browser.js
& 'C:/Users/ASUS/.codex/skills/playwright-cli/runtime/playwright-cli.cmd' close
~~~

The initial guided browser attempt exposed a 403 on a valid local save. The internal request URL differed from the incoming browser host. Origin validation was corrected to use the incoming host and forwarded protocol. After rebuilding and restarting, the complete browser test passed at 1440x1000 and 375x812. These were real Chromium browser checks using mobile viewport emulation, not physical phone tests.

Each run opened the landing page, clicked Try the demo, created the prefilled 40-meal listing, assigned Maya, accepted, canceled with 25 minutes left, suggested Jordan, verified At risk remained, accepted as Jordan, confirmed pickup and confirmed delivery. The guide selected roles and the backup. All actions used the normal UI.

Impact stayed at 0/0/0 before delivery and became 40 simulated meals / 1 delivery / 1 recovery after confirmation. Reload preserved completion. Another browser context started and reset a separate scenario without affecting the first completed shift.

No-backup replay passed at both sizes. Jordan was unavailable, Maya canceled and Priya could not arrive in time. Needs attention appeared and impact stayed 0/0/0. Resolve pickup window, a checked donor agreement and a later deadline allowed Priya to be suggested and accept. A second no-backup replay and reload passed.

Show next action focused the listing form. Reduced motion disabled the recovery animation. Guided cancellation, completion and no-backup screenshots were inspected. No horizontal overflow appeared at either width.

After a production process restart, restart-browser.js verified Needs attention, 0/0/0 impact and the saved cancellation event with 25 minutes left. It passed.

The health smoke command was

~~~powershell
node -e "fetch('http://127.0.0.1:3000/api/health').then(async response => { console.log('Health', response.status, await response.text()); if (!response.ok) process.exitCode=1; })"
~~~

It returned Health 200 {"status":"ok"}.

render.yaml prepares a single Node service and persistent SQLite disk. Provider-side Blueprint validation, Linux-host execution, public HTTPS/cookie checks and both public cancellation stories have not run. Local results must not be described as public verification.

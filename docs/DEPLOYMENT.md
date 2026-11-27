# Deployment preparation

Current free deployment configuration uses Render Free for the API, Neon Postgres for persistent hosted state, and Vercel for the frontend. DATABASE_URL is required on Render. No persistent disk is used. Local development retains SQLite when DATABASE_URL is absent. Hosted updates use an atomic revision comparison to prevent competing acceptances. Existing local sample sessions are not copied to Neon; hosted sessions initialize their own resettable demonstration data. Render Free can sleep when idle, so initial requests may be slow. Public workflow verification is still pending. The paid-disk notes below describe the earlier deployment option.

## Vercel frontend and Render backend

Both services deploy this repository. Deploy Render with render.yaml first, keeping one instance and the persistent disk. On Vercel select Next.js and Node 24, then set RESCUE_BACKEND_URL to the exact HTTPS Render service origin before building. This enables beforeFiles rewrites for /api/* so the browser uses the Vercel origin and its HTTPOnly session cookie. Do not set RESCUE_BACKEND_URL on Render: Render owns the API and SQLite storage.

On Render set RESCUE_FRONTEND_ORIGIN to the exact Vercel production HTTPS origin (no trailing slash). This permits POST requests forwarded from that frontend while preserving the existing origin checks. Preview domains are not automatically allowed. Redeploy Render after setting it, and redeploy Vercel whenever RESCUE_BACKEND_URL changes because rewrites are built into the deployment.

Account connections, a source repository accessible to Render, and billing for persistent Render storage are required. No public deployment has been completed. After deployment, verify both guided stories, browser session isolation, reset, and persistence after restarting Render through the Vercel URL.

Local judge validation passed on November 13, 2026. Public deployment is deferred for local testing. Future deployment needs an account connection and a source repository. No public URL or source repository URL has been verified.

The smallest prepared deployment retains Next.js, Node.js and SQLite. render.yaml defines one paid Node.js web service with a 1 GB persistent disk. No database account or AI API key is required.

The operator needs a Render account/workspace with billing enabled for a paid web service and persistent disk, plus a Git repository that Render can read. Connect Render through the available integration. Supply the repository URL and the workspace to deploy into. If the source must be published first, provide the intended GitHub owner/repository and authorize repository access. Do not paste passwords or API tokens into chat.

Review render.yaml before provisioning. It requests the 0.5c-512mb compute plan and a 1 GB disk. Costs are determined by the provider. The configuration is prepared locally, and its account-side validation is pending.

To deploy from the Render dashboard, create a Blueprint from the repository containing render.yaml and review the resources before applying. The build command is npm ci --include=dev && npm run build. The start command is npm run start -- --hostname 0.0.0.0 --port $PORT. Render provides PORT.

NODE_VERSION selects major version 24. RESCUE_DATA_DIR is /var/data/rescueos. The persistent disk mounts at /var/data. Keep numInstances at 1 because this database is local SQLite. The health endpoint /api/health returns 200 when database initialization/access succeeds and 503 if storage is unavailable. Storage initializes during runtime, when the disk is mounted.

Only writes under the persistent disk survive Render restarts and redeploys. Take SQLite-aware backups and retain the database and journal files together. This demo has no database replication or automated session cleanup.

After the provider reports a successful deployment, verify the literal returned URL. Open that public origin in a fresh test browser before running scripts/judge-browser.js. The script uses the current origin and runs recovery and no-backup stories at 1440px and 375px. Verify HTTPS cookies, a successful /api/health response, zero impact before delivery, 40 simulated meals after delivery, and zero after a no-backup replay. Restart the hosted service and run scripts/restart-browser.js against the retained test session to check event and state persistence. Only then add the public URL to the Devpost draft.

Public verification and provider-side Blueprint validation remain pending. The prepared source package is not proof of deployment.

Provider references checked on November 13, 2026 are [Render persistent disks](https://render.com/docs/disks), [Blueprint configuration](https://render.com/docs/blueprint-spec), [Node version selection](https://render.com/docs/node-version) and the installed Next.js deployment guide at node_modules/next/dist/docs/01-app/01-getting-started/17-deploying.md.


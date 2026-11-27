# Deployment

Deployed and browser-tested November 27, 2026.

- Frontend: https://rescueos-one.vercel.app/
- API: https://rescueos-api.onrender.com/
- Source: https://github.com/Mohammed-Shazeb/ClashDoctor
- Database: Neon Postgres, project RescueOS.

## Configuration

Both services deploy this repository's main branch. Build: npm ci --include=dev then npm run build. The production build uses Next.js's webpack builder. Render starts with npm run start -- --hostname 0.0.0.0 --port $PORT. Render supplies PORT and uses Node 24.

Vercel's RESCUE_BACKEND_URL is https://rescueos-api.onrender.com. Next.js beforeFiles rewrites proxy /api/*, including cookies, to Render. Rebuild Vercel after changing this value.

Render's DATABASE_URL contains the Neon credential in private environment configuration. Never commit it. RESCUE_FRONTEND_ORIGIN is https://rescueos-one.vercel.app without a trailing slash. Preview origins are not automatically allowed. Do not set RESCUE_BACKEND_URL on Render.

render.yaml describes a free Node service without a disk. Hosted data resides in Neon rather than Render's temporary filesystem. Schema and per-browser sample shifts initialize at runtime. Atomic revision comparison prevents competing updates from both committing. Without DATABASE_URL, local development uses SQLite at data/rescue.sqlite (configurable through RESCUE_DATA_DIR). Local sample shifts are not copied to Neon.

The live service was created directly through Render. The earlier paid-disk Blueprint attempt failed before applying. Editing render.yaml does not automatically reconfigure this directly created service; apply service settings through Render separately.

## Verification and limits

/api/health returned {"status":"ok"} through Vercel. Public browser tests passed recovery and no-backup stories at 1440px and 375px, including impact, replay, reload, session isolation, deadline extension, focus and reduced motion.

Render Free can sleep when idle; wake the demo before recording. Neon free-plan quotas apply. The production URL is publicly accessible; deployment-specific Vercel URLs may require login. A controlled hosted restart test, hosted concurrency stress test and full accessibility audit have not run. There is no automated session cleanup, abuse control, backup drill or production authentication. Use demonstration content only.


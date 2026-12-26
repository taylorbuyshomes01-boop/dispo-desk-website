# Deploying the Deal Room on Render (nothing here has been done for you)

**Why a change is needed:** `www.godispodesk.com` is a Render **Static Site**, which cannot run sessions, webhooks or APIs. The Deal Room is a Node **Web Service** that also serves the same static files, so no existing URL changes.

## Safest path: add a new Web Service, then move the domain
1. Render dashboard > **New > PostgreSQL** (name `dispo-desk-deal-room-db`). Copy its **Internal Database URL**.
2. **New > Web Service**, same GitHub repo, branch `deal-room` (merge to `main` after review).
   - Runtime: Node. **Root Directory:** `deal-room`. Build: `npm install`. Start: `npm start`. Health check path: `/deal-room/healthz`.
   - Environment: all variables in `.env.example`; also `NODE_ENV=production`, `DATABASE_URL=<internal URL>`. Generate `SESSION_SECRET`, `DEAL_ROOM_API_KEY`, `GHL_WEBHOOK_SECRET` with `openssl rand -hex 32`. Set `ADMIN_EMAILS` (e.g. `joey@lschomeinvestments.org,team@lschomeinvestments.org,orders@c2cclosings.com`) and `DISPO_REP_EMAILS` (e.g. `rep1@domain.com:Rep One,rep2@domain.com:Rep Two`; optional `TEAM_ROLES` maps admins to `joey`/`tc` chat labels) and `RESEND_API_KEY` (or `SMTP_*`).
3. Migrations run automatically at boot (`npm run migrate` does the same by hand). Optional demo data: Render Shell `npm run seed:deal-room` (staging only; example.com data).
4. Test on the `*.onrender.com` URL: `/`, `/jv`, `/market-advantage-program` (should 301), `/deal-room`.
5. **Cutover:** remove `www.godispodesk.com` from the Static Site's Custom Domains and add it to the Web Service (Render shows the DNS target; Cloudflare normally needs no change if it already points at Render, otherwise update the CNAME). Keep the apex redirecting to www. Keep the old Static Site until verified, then suspend it.
6. External hooks: GHL workflow Webhook action to `/api/webhooks/ghl/deal-sync` with header `x-deal-room-secret`. Slack app Event Subscriptions Request URL `/api/webhooks/slack/events`, event `message.groups` (private channels), scopes `chat:write`, `groups:read`, `groups:history`, `groups:write` (only for auto-create). Bots send `Authorization: Bearer <DEAL_ROOM_API_KEY>` to `/api/bot/*`.

## Notes
- Run exactly **one instance**: rate limiting and the live-chat event bus are in-memory. (Chat still works on more instances via the 5-second polling fallback, but SSE nudges and limits are per instance.)
- Cloudflare: do not cache `/deal-room*` or `/api/*` (they send `Cache-Control: no-store`); SSE needs response buffering off (we send `X-Accel-Buffering: no`).
- The service type changes from Static Site to Web Service for `www`. Rollback = point the domain back at the Static Site.

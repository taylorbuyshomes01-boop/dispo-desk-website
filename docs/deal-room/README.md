# Deal Room: local development
```
cd deal-room && npm install        # Node >= 22.5 (uses built-in node:sqlite locally)
npm run seed:deal-room             # creates deal-room/data/deal-room.sqlite + 2 sample deals
npm start                          # http://localhost:3000/deal-room
npm test                           # smoke tests (in-memory DB)
```
With no email provider configured, magic links print to the server console (dev only). Set `ADMIN_EMAILS=you@example.com` for the admin dashboard and `DISPO_REP_EMAILS=rep@example.com:Rep Name` for a dispo rep login. See `.env.example`, `ghl-payload.md`, `deploy-render.md`.

## Bot API quick reference (Bearer `DEAL_ROOM_API_KEY`; `:id` = id, slug or GHL opportunity id)
- `GET /api/bot/deals?stage=&exit_type=&jv_partner_email=&updated_since=`; `GET /api/bot/deals/:id`
- `POST /api/bot/deals/:id/update` (outreach increment/set, milestones, deal fields, message; message defaults to `internal_only`)
- `POST /api/bot/deals/:id/daily-report` (Day 1/2/3 or post-72h; defaults to unpublished draft; cumulative totals are recomputed from all saved reports unless `update_cumulative:false`)

## Access tiers
| Tier | Env | Sees | Can do |
| --- | --- | --- | --- |
| Admin | `ADMIN_EMAILS` | every deal; filters: stage, exit type (Cash / Novations), dispo rep, search | chat + internal notes, publish/unpublish EOD reports, update TC milestones (status + notes) |
| Dispo rep | `DISPO_REP_EMAILS` | only deals whose `assigned_dispo_rep_email` or `assigned_dispo_rep_name` matches (case-insensitive); others 404 | chat + internal notes |
| JV partner | their login email | only their own deals; others 404 | chat (public only) |

JV partners' outreach tiles are summed from **published** daily reports only (a deal with no reports at all falls back to the live row). Admins/reps/bots see totals that include drafts.

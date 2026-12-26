# Deal Room: local development
```
cd deal-room && npm install        # Node >= 22.5 (uses built-in node:sqlite locally)
npm run seed:deal-room             # creates deal-room/data/deal-room.sqlite + 2 sample deals
npm start                          # http://localhost:3000/deal-room
npm test                           # smoke tests (in-memory DB)
```
With no email provider configured, magic links print to the server console (dev only). Set `TEAM_EMAILS=you@example.com` to get the team dashboard. See `.env.example`, `ghl-payload.md`, `deploy-render.md`.

## Bot API quick reference (Bearer `DEAL_ROOM_API_KEY`; `:id` = id, slug or GHL opportunity id)
- `GET /api/bot/deals?stage=&exit_type=&jv_partner_email=&updated_since=`; `GET /api/bot/deals/:id`
- `POST /api/bot/deals/:id/update` (outreach increment/set, milestones, deal fields, message; message defaults to `internal_only`)
- `POST /api/bot/deals/:id/daily-report` (Day 1/2/3 or post-72h; defaults to unpublished draft; cumulative totals are recomputed from all saved reports unless `update_cumulative:false`)

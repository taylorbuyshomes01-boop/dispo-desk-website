# Phase 0: Repo inspection and plan

## What the repo is
- **Static HTML/CSS/vanilla JS**, hand-written pages plus Python generators in `scripts/site/`. Confirmed: no framework, no root server, no DB.
- Routing and headers live in **`_redirects`** (301s and `200` clean-URL rewrites, e.g. `/jv -> /jv.html`) and **`_headers`** (per-path CSP, cache rules). Custom `404.html`. Root `package.json` only builds the market-report page.
- **`render.yaml`** declares ONE service: `dispo-desk-uploads`, a Node/Express **Web Service** (`rootDir: server`) for the JV form upload to GHL. The marketing site itself is deployed separately as a **Render Static Site** (not declared in `render.yaml`; it is configured in the Render dashboard).
- Design tokens are in `css/styles.css` `:root` (matches the brief). Header is `<header class="nav">` with `.nav-logo`; footer is `.footer`. No existing auth, sessions or admin pages. No DB/ORM.
- Node is **not installed** on this Mac; verification used a portable Node 22 (checksum-verified) kept outside the repo.

## Plan (implemented)
- New folder **`deal-room/`**: a Node/Express server that serves the existing static files UNCHANGED (it reads the repo's own `_redirects` and `_headers`, clean URLs, 404.html, apex to www) and adds `/deal-room`, `/api/webhooks/*`, `/api/bot/*`.
- DB: Postgres via `DATABASE_URL` in production, `node:sqlite` file DB locally/tests. One thin portable SQL layer (`deal-room/src/db`) instead of an ORM, so there is nothing to keep in sync between two providers. Migrations: `deal-room/src/db/migrations/*.sql`.
- Existing upload service in `server/` is untouched.

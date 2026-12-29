'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const { createApp } = require('../src/server');
const { seedDealRoom } = require('../scripts/seed');

const KEY = 'test-api-key-123';
const GHL_SECRET = 'ghl-secret-xyz';
const SLACK_SECRET = 'slack-signing-secret';
let app, ctx, close, server, base, seeded;

before(async () => {
  ({ app, ctx, close } = await createApp({
    sqlitePath: ':memory:', databaseUrl: '', apiKey: KEY, ghlSecret: GHL_SECRET, slackSigningSecret: SLACK_SECRET, slackBotToken: '',
    sessionSecret: 'test-session-secret', adminEmails: ['joey@example.com', 'esther@example.com'], teamRoles: { 'joey@example.com': 'joey' },
    repEmails: { 'marcus@example.com': 'Marcus', 'dana@example.com': 'Dana', 'nodeals@example.com': 'No Deals Rep' },
    isProd: false, notifyThrottleMs: 0, sendWelcome: false, loginIpLimit: 1000, loginEmailLimit: 1000,
  }));
  server = await new Promise((r) => { const s = app.listen(0, '127.0.0.1', () => r(s)); });
  base = `http://127.0.0.1:${server.address().port}`;
  ctx.config.baseUrl = base;
  seeded = await seedDealRoom(ctx);
});
after(async () => { server.close(); await close(); });

const H = { Origin: '' };
const req = (path, opts = {}) => fetch(base + path, { redirect: 'manual', ...opts, headers: { Origin: base, ...(opts.headers || {}) } });
const form = (o) => new URLSearchParams(o).toString();
const FORM = { 'Content-Type': 'application/x-www-form-urlencoded' };
const bot = (path, body, key = KEY) => req('/api/bot' + path, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key }, body: JSON.stringify(body) });
const botGet = (path) => req('/api/bot' + path, { headers: { Authorization: 'Bearer ' + KEY } });

async function login(email) {
  const before = ctx.mailer.outbox.length;
  const r = await req('/deal-room/auth/request', { method: 'POST', headers: FORM, body: form({ email }) });
  assert.equal(r.status, 200);
  const mail = ctx.mailer.outbox.slice(before).find((m) => m.to === email);
  assert.ok(mail, 'magic link email sent');
  const token = /token=([^\s&]+)/.exec(mail.text)[1];
  const confirm = await req('/deal-room/auth/verify?token=' + token);
  assert.equal(confirm.status, 200);
  const v = await req('/deal-room/auth/verify', { method: 'POST', headers: FORM, body: form({ token: decodeURIComponent(token) }) });
  assert.equal(v.status, 303);
  const cookie = v.headers.get('set-cookie');
  assert.match(cookie, /HttpOnly/); assert.match(cookie, /SameSite=Lax/);
  return cookie.split(';')[0];
}
const as = (cookie) => ({ headers: { Cookie: cookie } });

test('existing site pages still served; old Market Advantage URL 301s', async () => {
  for (const p of ['/', '/jv', '/novations', '/how-to-jv-a-novation', '/market-advantage-partnership', '/jv.html']) {
    const r = await req(p); assert.equal(r.status, 200, p);
  }
  for (const p of ['/market-advantage-program', '/market-advantage-program/', '/market-advantage-program.html']) {
    const r = await req(p); assert.equal(r.status, 301, p); assert.equal(r.headers.get('location'), '/market-advantage-partnership');
  }
  const r404 = await req('/definitely-not-a-page'); assert.equal(r404.status, 404);
  assert.match(await r404.text(), /<html/i);
  assert.match((await req('/jv')).headers.get('content-security-policy') || '', /leadconnectorhq/); // _headers honoured
  assert.equal((await req('/jv/')).status, 301); // _redirects honoured
});

test('repo/server files are never served', async () => {
  for (const p of ['/server/index.js', '/deal-room/src/config.js', '/_redirects', '/CLAUDE-CODE-MASTER-PROMPT.md', '/package.json', '/docs/deal-room/00-repo-inspection.md', '/.git/config', '/scripts/site/build.py']) {
    assert.equal((await req(p)).status, 404, p);
  }
});

test('magic link: neutral response, single use, expiry, bad token', async () => {
  const before = ctx.mailer.outbox.length;
  const r = await req('/deal-room/auth/request', { method: 'POST', headers: FORM, body: form({ email: 'nobody@example.com' }) });
  assert.match(await r.text(), /If that email is on a deal, we sent you a sign-in link/);
  assert.equal(ctx.mailer.outbox.length, before, 'no email for unknown address');
  await req('/deal-room/auth/request', { method: 'POST', headers: FORM, body: form({ email: 'cash.partner@example.com' }) });
  const token = decodeURIComponent(/token=([^\s&]+)/.exec(ctx.mailer.outbox.at(-1).text)[1]);
  const stored = await ctx.db.query('SELECT * FROM magic_links');
  assert.ok(stored.every((m) => m.token_hash.length === 64 && m.token_hash !== token), 'only hashes stored');
  assert.equal((await req('/deal-room/auth/verify', { method: 'POST', headers: FORM, body: form({ token }) })).status, 303);
  assert.equal((await req('/deal-room/auth/verify', { method: 'POST', headers: FORM, body: form({ token }) })).status, 400, 'single use');
  await req('/deal-room/auth/request', { method: 'POST', headers: FORM, body: form({ email: 'cash.partner@example.com' }) });
  const t2 = decodeURIComponent(/token=([^\s&]+)/.exec(ctx.mailer.outbox.at(-1).text)[1]);
  await ctx.db.run("UPDATE magic_links SET expires_at = '2000-01-01T00:00:00.000Z' WHERE used_at IS NULL");
  assert.equal((await req('/deal-room/auth/verify', { method: 'POST', headers: FORM, body: form({ token: t2 }) })).status, 400, 'expired');
  assert.equal((await req('/deal-room/auth/verify?token=garbage')).status, 400);
});

test('CSRF: cross-site POST is rejected; logged-out deal URL redirects to login', async () => {
  const r = await fetch(base + '/deal-room/auth/request', { method: 'POST', redirect: 'manual', headers: { ...FORM, Origin: 'https://evil.example' }, body: form({ email: 'a@b.co' }) });
  assert.equal(r.status, 403);
  const r2 = await fetch(base + '/deal-room/auth/request', { method: 'POST', redirect: 'manual', headers: FORM, body: form({ email: 'a@b.co' }) });
  assert.equal(r2.status, 403, 'no Origin/Referer');
  assert.equal((await req('/deal-room/' + seeded.cash.slug)).status, 303);
});

test('JV partner is locked to own deals and never sees internal messages', async () => {
  const cookie = await login('cash.partner@example.com');
  const home = await req('/deal-room', as(cookie));
  assert.equal(home.status, 302); assert.equal(home.headers.get('location'), '/deal-room/' + seeded.cash.slug);
  const own = await req('/deal-room/' + seeded.cash.slug, as(cookie));
  assert.equal(own.status, 200);
  const html = await own.text();
  assert.doesNotMatch(html, /INTERNAL:/); assert.match(html, /Welcome to your Deal Room/);
  assert.match(html, /noindex/); assert.match(own.headers.get('content-security-policy'), /script-src 'self'/);
  assert.equal((await req('/deal-room/' + seeded.novation.slug, as(cookie))).status, 404, 'other partner deal');
  assert.equal((await req('/deal-room/' + seeded.novation.id, as(cookie))).status, 404, 'by id too');
  assert.equal((await req(`/deal-room/${seeded.novation.slug}/messages.json`, as(cookie))).status, 404);
  const mj = await (await req(`/deal-room/${seeded.cash.slug}/messages.json`, as(cookie))).json();
  assert.ok(mj.messages.length >= 3); assert.ok(mj.messages.every((m) => !/INTERNAL/.test(m.html)));
  // JV partner cannot publish reports, and cannot post an internal note
  const rep = (await ctx.db.query('SELECT id FROM deal_daily_reports WHERE deal_id = ? LIMIT 1', [seeded.cash.id]))[0];
  assert.equal((await req(`/deal-room/${seeded.cash.slug}/reports/${rep.id}/unpublish`, { method: 'POST', headers: { ...FORM, Cookie: cookie } })).status, 404);
  const post = await req(`/deal-room/${seeded.cash.slug}/messages`, { method: 'POST', headers: { ...FORM, Accept: 'application/json', Cookie: cookie }, body: form({ body: '<b>hi</b> from partner', internal: '1' }) });
  assert.equal(post.status, 201);
  const row = (await ctx.db.query("SELECT * FROM deal_messages WHERE body LIKE '%from partner%'"))[0];
  assert.equal(row.visibility, 'public_to_jv'); assert.equal(row.sender_role, 'jv_partner');
  assert.match((await post.json()).html, /&lt;b&gt;hi&lt;\/b&gt;/, 'escaped');
  const bad = await req(`/deal-room/${seeded.cash.slug}/messages`, { method: 'POST', headers: { ...FORM, Accept: 'application/json', Cookie: cookie }, body: form({ body: 'x', attachment_url: 'javascript:alert(1)' }) });
  assert.equal(bad.status, 400);
});

test('team sees all deals, can filter, and sees internal notes + drafts', async () => {
  const cookie = await login('joey@example.com');
  const all = await (await req('/deal-room', as(cookie))).text();
  assert.match(all, /123 Sample Oak St/); assert.match(all, /456 Example Maple Ave/);
  assert.match(all, /5-Day Pre-Seller-COE Warning/);
  const nov = await (await req('/deal-room?exit_type=novation', as(cookie))).text();
  assert.match(nov, /456 Example Maple/); assert.doesNotMatch(nov, /123 Sample Oak/);
  const cash = await (await req('/deal-room?q=oak&stage=Marketing%20Live', as(cookie))).text();
  assert.match(cash, /123 Sample Oak/); assert.doesNotMatch(cash, /456 Example/);
  const room = await (await req('/deal-room/' + seeded.novation.slug, as(cookie))).text();
  assert.match(room, /Team Communication Quick Reminder/); assert.match(room, /#deal-&lt;address&gt;/); assert.match(room, /!jv/); // admin sees reminder
  assert.ok(room.indexOf('Team Communication Quick Reminder') < room.indexOf('Private Deal Chat'), 'reminder sits above chat');
  assert.match(room, /INTERNAL: payoff letter/); assert.match(room, /Draft &middot; Not visible to JV partner/); assert.match(room, /Publish to JV Partner/);
  const note = await req(`/deal-room/${seeded.cash.slug}/messages`, { method: 'POST', headers: { ...FORM, Accept: 'application/json', Cookie: cookie }, body: form({ body: 'team-only note', internal: '1' }) });
  assert.equal(note.status, 201);
  assert.equal((await ctx.db.query("SELECT visibility FROM deal_messages WHERE body = 'team-only note'"))[0].visibility, 'internal_only');
});

test('5-day warning badge + hidden draft for the novation JV partner', async () => {
  const cookie = await login('novation.partner@example.com');
  const html = await (await req('/deal-room/' + seeded.novation.slug, as(cookie))).text();
  assert.match(html, /5-Day Pre-Seller-COE Warning/);
  assert.match(html, /dr-badge-gold">Novations</); assert.doesNotMatch(html, /Market Advantage/); // Deal Room labels: Cash / Novations
  assert.match(html, /Day 1/); assert.match(html, /Strong retail interest/);
  assert.doesNotMatch(html, /DRAFT: two retail offers/); assert.doesNotMatch(html, /Review with Joey/); assert.doesNotMatch(html, /Not visible to JV partner/);
  assert.match(html, /Day 2 report coming at end of day|>Pending</); // draft shows as pending, never its contents
  assert.doesNotMatch(html, /INTERNAL:/);
  assert.match(html, /8 complete|\d of 8 complete/);
});

test('GHL webhook: rejects bad secret, upserts idempotently', async () => {
  const payload = { type: 'OpportunityStageUpdate', id: 'opp-test-1', locationId: 'JWrxhCfzKypakgaWZVom', pipelineId: 'FdrX2oRqM9wm5j3Mg6UL', pipelineStageName: 'Intake',
    contact: { id: 'c-1', email: 'New.Partner@Example.com', name: 'New Partner' },
    customFields: [{ id: 'o4jY6TfsOzw6Jp03IAJJ', fieldValue: '9 Test Rd, Macon, GA' }], seller_coe_date: '2027-02-20', jv_buyer_coe_date: '02/16/2027', foreclosure: 'yes' };
  const send = (secret, body = payload) => req('/api/webhooks/ghl/deal-sync', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(secret ? { 'x-deal-room-secret': secret } : {}) }, body: JSON.stringify(body) });
  assert.equal((await send('wrong')).status, 401);
  assert.equal((await send(null)).status, 401);
  const a = await send(GHL_SECRET); assert.equal(a.status, 201);
  const b = await send(GHL_SECRET, { ...payload, pipelineStageName: 'Marketing Live' }); assert.equal(b.status, 200);
  const deals = await ctx.db.query("SELECT * FROM deals WHERE ghl_opportunity_id = 'opp-test-1'");
  assert.equal(deals.length, 1); assert.equal(deals[0].stage, 'Marketing Live'); assert.equal(deals[0].exit_type, 'novation');
  assert.equal(deals[0].property_address, '9 Test Rd, Macon, GA'); assert.equal(deals[0].is_foreclosure, 1); assert.equal(deals[0].jv_buyer_coe_date, '2027-02-16');
  assert.equal((await ctx.db.query('SELECT * FROM tc_milestones WHERE deal_id = ?', [deals[0].id])).length, 8);
  assert.equal((await ctx.db.query("SELECT * FROM jv_partners WHERE email = 'new.partner@example.com'")).length, 1);
  assert.equal((await send(GHL_SECRET, { ...payload, pipelineId: 'other', id: 'opp-x' })).status, 422);
  assert.ok((await ctx.db.query("SELECT * FROM webhook_audit_log WHERE source = 'ghl'")).length >= 3);
  assert.ok(!JSON.stringify(await ctx.db.query('SELECT payload_json FROM webhook_audit_log')).includes(GHL_SECRET));
});

test('bot update: auth, defaults to internal_only, validation, no negative counters', async () => {
  const path = `/deals/${seeded.cash.slug}/update`;
  assert.equal((await req('/api/bot' + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })).status, 401);
  assert.equal((await bot(path, {}, 'bad')).status, 401);
  const ok = await bot(path, { updated_by: 'dispo_bot', outreach: { increment: { texts_sent: 10, ping_ping_calls_wavv: -9999 }, set: { offers_received: 3, assigned_dispo_rep_name: 'Marcus' } },
    milestones: [{ key: 'title_opened', status: 'complete', notes: 'Opened' }], deal: { stage: 'Under Contract' }, message: { body: 'bot note secret-bot-chatter', sender_name: 'TC Bot' } });
  assert.equal(ok.status, 200);
  const snap = await ok.json();
  assert.equal(snap.outreach.ping_ping_calls_wavv, 0); assert.equal(snap.outreach.texts_sent, 310);
  assert.equal(snap.outreach.ping_ping_calls_total, snap.outreach.ping_ping_calls_wavv + snap.outreach.ping_ping_calls_crm);
  assert.equal(snap.deal.stage, 'Under Contract');
  const m = snap.messages.find((x) => x.body.includes('secret-bot-chatter'));
  assert.equal(m.visibility, 'internal_only'); assert.equal(m.sender_role, 'bot_update');
  assert.equal((await bot(path, { outreach: { set: { ping_ping_calls_total: 5 } } })).status, 400);
  assert.equal((await bot(path, { milestones: [{ key: 'nope', status: 'complete' }] })).status, 400);
  assert.equal((await bot(path, { milestones: [{ key: 'title_opened', status: 'weird' }] })).status, 400);
  assert.equal((await bot(path, { outreach: { set: { texts_sent: -4 } } })).status, 400);
  const pub = await bot(path, { message: { body: 'public one', visibility: 'public_to_jv' } });
  assert.equal((await pub.json()).messages.find((x) => x.body === 'public one').visibility, 'public_to_jv');
  const cookie = await login('cash.partner@example.com');
  const mj = JSON.stringify(await (await req(`/deal-room/${seeded.cash.slug}/messages.json`, as(cookie))).json());
  assert.ok(!mj.includes('secret-bot-chatter')); assert.ok(mj.includes('public one'));
  // read endpoints
  assert.equal((await req('/api/bot/deals')).status, 401);
  const list = await (await botGet('/deals?exit_type=cash')).json();
  assert.ok(list.deals.every((d) => d.exit_type === 'cash'));
  assert.equal((await botGet('/deals/does-not-exist')).status, 404);
});

test('daily report endpoint: auth, draft default, idempotent resend, cumulative, publish rules', async () => {
  const slug = seeded.cash.slug; const path = `/deals/${slug}/daily-report`;
  const body = { created_by: 'dispo_bot', day_number: 3, report_date: '2027-01-03', texts_sent: 100, investorlift_blasts: 1, investorlift_views: 50, investorlift_inquiries: 5,
    investorlift_offers: 1, ping_ping_calls_wavv: 20, ping_ping_calls_crm: 8, assigned_dispo_rep_name: 'Marcus', assigned_dispo_rep_calls: 15,
    buyer_feedback_summary: 'Day three feedback ZZZ', next_steps: 'Do the next thing' };
  assert.equal((await req('/api/bot' + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })).status, 401);
  assert.equal((await bot(path, body, 'nope')).status, 401);
  const before = (await botGet('/deals/' + slug).then((r) => r.json())).outreach;
  const a = await (await bot(path, body)).json();
  assert.equal(a.report.published_to_jv, false); assert.equal(a.report.ping_ping_calls_total, 28);
  const again = await (await bot(path, { ...body, texts_sent: 110 })).json();
  assert.equal(again.report.id, a.report.id);
  assert.equal((await ctx.db.query('SELECT * FROM deal_daily_reports WHERE deal_id = ? AND day_number = 3', [seeded.cash.id])).length, 1);
  assert.equal(again.outreach.texts_sent, 160 + 140 + 110, 'recomputed as the sum of saved reports (earlier 5b increments are replaced), never double counted');
  assert.ok(before.texts_sent !== again.outreach.texts_sent);
  assert.equal(again.outreach.ping_ping_calls_total, again.outreach.ping_ping_calls_wavv + again.outreach.ping_ping_calls_crm);
  assert.notEqual(again.outreach.latest_feedback_summary, 'Day three feedback ZZZ', 'draft is not the latest published note');
  // JV partner can't see the draft
  const cookie = await login('cash.partner@example.com');
  let html = await (await req('/deal-room/' + slug, as(cookie))).text();
  assert.doesNotMatch(html, /Day three feedback ZZZ/);
  // publish -> visible, summary becomes latest note, JV gets one email
  const mails = ctx.mailer.outbox.length;
  const pub = await (await bot(path, { ...body, texts_sent: 110, published_to_jv: true })).json();
  assert.equal(pub.report.published_to_jv, true);
  assert.equal(pub.outreach.latest_feedback_summary, 'Day three feedback ZZZ');
  await new Promise((r) => setTimeout(r, 100));
  assert.ok(ctx.mailer.outbox.slice(mails).some((m) => m.to === 'cash.partner@example.com'), 'JV notified on first publish');
  html = await (await req('/deal-room/' + slug, as(cookie))).text();
  assert.match(html, /Day three feedback ZZZ/);
  // update_cumulative:false leaves totals alone
  const frozen = (await botGet('/deals/' + slug).then((r) => r.json())).outreach.texts_sent;
  await bot(path, { ...body, texts_sent: 999, update_cumulative: false });
  assert.equal((await botGet('/deals/' + slug).then((r) => r.json())).outreach.texts_sent, frozen);
  // post-72h reports: one per date
  const p1 = await (await bot(path, { report_date: '2027-01-10', texts_sent: 5, published_to_jv: true })).json();
  const p2 = await (await bot(path, { report_date: '2027-01-10', texts_sent: 6 })).json();
  assert.equal(p1.report.id, p2.report.id); assert.equal(p2.report.day_number, null);
  assert.equal((await bot(path, { day_number: 4 })).status, 400);
  assert.equal((await bot(path, { day_number: 1, texts_sent: -1 })).status, 400);
});

test('team can publish / unpublish a draft from the UI', async () => {
  const cookie = await login('joey@example.com');
  const draft = (await ctx.db.query('SELECT id FROM deal_daily_reports WHERE deal_id = ? AND published_to_jv = 0', [seeded.novation.id]))[0];
  const r = await req(`/deal-room/${seeded.novation.slug}/reports/${draft.id}/publish`, { method: 'POST', headers: { ...FORM, Cookie: cookie } });
  assert.equal(r.status, 303);
  assert.equal((await ctx.db.query('SELECT published_to_jv FROM deal_daily_reports WHERE id = ?', [draft.id]))[0].published_to_jv, 1);
  await req(`/deal-room/${seeded.novation.slug}/reports/${draft.id}/unpublish`, { method: 'POST', headers: { ...FORM, Cookie: cookie } });
  assert.equal((await ctx.db.query('SELECT published_to_jv FROM deal_daily_reports WHERE id = ?', [draft.id]))[0].published_to_jv, 0);
});

test('Slack events: signature, challenge, dedupe, internal by default, !jv goes public', async () => {
  await bot(`/deals/${seeded.cash.slug}/update`, { deal: { slack_channel_id: 'C0TESTDEAL' } });
  const send = (obj, { secret = SLACK_SECRET, ts = String(Math.floor(Date.now() / 1000)), sig } = {}) => {
    const raw = JSON.stringify(obj);
    const s = sig || 'v0=' + crypto.createHmac('sha256', secret).update(`v0:${ts}:${raw}`).digest('hex');
    return req('/api/webhooks/slack/events', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Slack-Request-Timestamp': ts, 'X-Slack-Signature': s }, body: raw });
  };
  const ev = (id, text, extra = {}) => ({ type: 'event_callback', event_id: id, event: { type: 'message', channel: 'C0TESTDEAL', user: 'U1', text, ts: '1700000000.' + id.slice(-3), ...extra } });
  assert.equal((await send({ type: 'url_verification', challenge: 'abc' }, { secret: 'wrong' })).status, 401);
  assert.equal((await send(ev('Ev001', 'x'), { sig: 'v0=deadbeef' })).status, 401);
  assert.equal((await send(ev('Ev001', 'x'), { ts: String(Math.floor(Date.now() / 1000) - 3600) })).status, 401, 'stale');
  assert.equal((await (await send({ type: 'url_verification', challenge: 'abc' })).json()).challenge, 'abc');
  assert.equal((await send(ev('Ev100', 'plain team chatter'))).status, 200);
  assert.equal((await ctx.db.query("SELECT visibility FROM deal_messages WHERE body = 'plain team chatter'"))[0].visibility, 'internal_only');
  assert.equal((await send(ev('Ev101', '!jv Hello partner, offer is in'))).status, 200);
  const jv = (await ctx.db.query("SELECT * FROM deal_messages WHERE body = 'Hello partner, offer is in'"))[0];
  assert.equal(jv.visibility, 'public_to_jv'); assert.ok(jv.slack_ts);
  await send(ev('Ev101', '!jv Hello partner, offer is in')); // retry
  assert.equal((await ctx.db.query("SELECT * FROM deal_messages WHERE body = 'Hello partner, offer is in'")).length, 1, 'deduped');
  await send(ev('Ev102', 'bot says hi', { bot_id: 'B1' }));
  await send(ev('Ev103', 'edited', { subtype: 'message_changed' }));
  assert.equal((await ctx.db.query("SELECT * FROM deal_messages WHERE body IN ('bot says hi','edited')")).length, 0);
});

test('mobile-first CSS present; no inline styles or scripts in Deal Room pages', async () => {
  const cookie = await login('joey@example.com');
  const html = await (await req('/deal-room/' + seeded.cash.slug, as(cookie))).text();
  // The only inline script allowed is the tiny theme bootstrap in <head> (CSP-allowed by its sha256).
  const noTheme = html.replace(/<script>\(function\(\)\{try\{var t=localStorage\.getItem\('dealroom-theme'\)[^<]*<\/script>/, '');
  assert.doesNotMatch(html, /\sstyle=/); assert.doesNotMatch(noTheme, /<script(?![^>]*src=)/);
  const css = await (await req('/deal-room/assets/deal-room.css')).text();
  assert.match(css, /@media \(min-width: 960px\)/);
});

const tileVal = (html, label) => { const m = new RegExp('dr-tile-label">' + label + '</span><span class="dr-tile-value">([\\d,]+)<').exec(html); return m && m[1]; };

test('login page: gold WARNING banner sits directly above the email input', async () => {
  const html = await (await req('/deal-room')).text();
  const warn = 'WARNING: Only use the exact email address you used when submitting your deal to the JV Portal to view your live deals and communicate with the team.';
  assert.ok(html.includes(warn));
  assert.ok(html.indexOf(warn) < html.indexOf('id="email"'), 'banner above input');
  assert.match(html, /<p class="dr-warning"[^>]*><strong>WARNING/);
  const css = await (await req('/deal-room/assets/deal-room.css')).text();
  assert.match(css, /\.dr-warning \{[^}]*border: 2px solid var\(--gold\)/);
  assert.match(css, /\.dr-warning strong \{ font-weight: 700/);
});

test('empty-deals state repeats the warning with switch-email button and contact line', async () => {
  const cookie = await login('nodeals@example.com');
  const html = await (await req('/deal-room', as(cookie))).text();
  assert.match(html, /WARNING: Only use the exact email address/);
  assert.match(html, /Sign in with a different email/);
  assert.match(html, /dispo@lschomeinvestments\.org/); assert.match(html, /\(470\) 942-2958/); assert.doesNotMatch(html, /team@lschomeinvestments\.org/);
});

test('dispo rep: sees ONLY assigned deals, 404 on others, no publish / milestone edits', async () => {
  const cookie = await login('marcus@example.com');
  const dash = await (await req('/deal-room', as(cookie))).text();
  assert.match(dash, /123 Sample Oak St/); assert.doesNotMatch(dash, /456 Example Maple/); assert.match(dash, /My Assigned Deals/);
  assert.equal((await req('/deal-room/' + seeded.cash.slug, as(cookie))).status, 200);
  for (const p of [`/deal-room/${seeded.novation.slug}`, `/deal-room/${seeded.novation.id}`, `/deal-room/${seeded.novation.slug}/messages.json`, `/deal-room/${seeded.novation.slug}/stream`]) {
    assert.equal((await req(p, as(cookie))).status, 404, p);
  }
  assert.equal((await req(`/deal-room/${seeded.novation.slug}/messages`, { method: 'POST', headers: { ...FORM, Accept: 'application/json', Cookie: cookie }, body: form({ body: 'nope' }) })).status, 404);
  // rep can read internal notes and post internal notes on their deal
  const room = await (await req('/deal-room/' + seeded.cash.slug, as(cookie))).text();
  assert.match(room, /INTERNAL: seller is slow/); assert.doesNotMatch(room, /dr-ms-edit/); assert.doesNotMatch(room, /Publish to JV Partner|Unpublish/);
  const note = await req(`/deal-room/${seeded.cash.slug}/messages`, { method: 'POST', headers: { ...FORM, Accept: 'application/json', Cookie: cookie }, body: form({ body: 'rep internal note', internal: '1' }) });
  assert.equal(note.status, 201);
  assert.equal((await ctx.db.query("SELECT visibility FROM deal_messages WHERE body = 'rep internal note'"))[0].visibility, 'internal_only');
  // reps cannot publish reports or edit milestones
  const rep = (await ctx.db.query('SELECT id FROM deal_daily_reports WHERE deal_id = ? LIMIT 1', [seeded.cash.id]))[0];
  assert.equal((await req(`/deal-room/${seeded.cash.slug}/reports/${rep.id}/unpublish`, { method: 'POST', headers: { ...FORM, Cookie: cookie } })).status, 404);
  assert.equal((await req(`/deal-room/${seeded.cash.slug}/milestones/title_opened`, { method: 'POST', headers: { ...FORM, Cookie: cookie }, body: form({ status: 'blocked', notes: 'x' }) })).status, 404);
  // matching by rep NAME alone (case-insensitive) also grants access; reassigning removes it again
  await bot(`/deals/${seeded.novation.slug}/update`, { deal: { assigned_dispo_rep_email: '', assigned_dispo_rep_name: 'MARCUS' } });
  assert.equal((await req('/deal-room/' + seeded.novation.slug, as(cookie))).status, 200, 'name match');
  await bot(`/deals/${seeded.novation.slug}/update`, { deal: { assigned_dispo_rep_email: 'Dana@Example.com', assigned_dispo_rep_name: 'Dana' } });
  assert.equal((await req('/deal-room/' + seeded.novation.slug, as(cookie))).status, 404, 'reassigned away');
  assert.equal((await ctx.db.query('SELECT assigned_dispo_rep_email AS e FROM deals WHERE id = ?', [seeded.novation.id]))[0].e, 'dana@example.com');
});

test('admin dashboard can filter by assigned dispo rep', async () => {
  const cookie = await login('esther@example.com');
  const html = await (await req('/deal-room?rep=Dana', as(cookie))).text();
  assert.match(html, /456 Example Maple/); assert.doesNotMatch(html, /123 Sample Oak/);
  assert.match(html, /name="rep"/); assert.match(html, /Admin Dashboard/);
  const nov = await (await req('/deal-room?exit_type=novation', as(cookie))).text();
  assert.match(nov, /<option value="novation" selected>Novations</);
});

test('JV totals come from PUBLISHED reports only; team totals include drafts', async () => {
  const jv = await login('novation.partner@example.com');
  const jvHtml = await (await req('/deal-room/' + seeded.novation.slug, as(jv))).text();
  assert.equal(tileVal(jvHtml, 'Texts Sent'), '210', 'only published Day 1 (draft 95 excluded)');
  assert.equal(tileVal(jvHtml, 'Paula Calls'), '65');
  assert.doesNotMatch(jvHtml, /dr-tile-value">305</); assert.doesNotMatch(jvHtml, /dr-tile-value">96</);
  assert.doesNotMatch(jvHtml, /dr-tile-value">40</); // 28 + 14 rep calls would be 42; published only = 28
  assert.equal(tileVal(jvHtml, 'Assigned DSM Calls'), '28');
  assert.doesNotMatch(jvHtml, /DRAFT: two retail offers/);
  const team = await login('joey@example.com');
  const teamHtml = await (await req('/deal-room/' + seeded.novation.slug, as(team))).text();
  assert.equal(tileVal(teamHtml, 'Texts Sent'), '305'); assert.equal(tileVal(teamHtml, 'Paula Calls'), '96');
  // publishing the draft updates the JV totals; unpublishing removes them again
  const draft = (await ctx.db.query('SELECT id FROM deal_daily_reports WHERE deal_id = ? AND published_to_jv = 0', [seeded.novation.id]))[0];
  await req(`/deal-room/${seeded.novation.slug}/reports/${draft.id}/publish`, { method: 'POST', headers: { ...FORM, Cookie: team } });
  assert.equal(tileVal(await (await req('/deal-room/' + seeded.novation.slug, as(jv))).text(), 'Texts Sent'), '305');
  await req(`/deal-room/${seeded.novation.slug}/reports/${draft.id}/unpublish`, { method: 'POST', headers: { ...FORM, Cookie: team } });
  assert.equal(tileVal(await (await req('/deal-room/' + seeded.novation.slug, as(jv))).text(), 'Texts Sent'), '210');
});

test('admins update TC milestones (status + notes) from the Deal Room UI', async () => {
  const admin = await login('esther@example.com');
  const slug = seeded.novation.slug;
  const room = await (await req('/deal-room/' + slug, as(admin))).text();
  assert.match(room, new RegExp(`action="/deal-room/${slug}/milestones/alta_payoffs"`));
  const r = await req(`/deal-room/${slug}/milestones/alta_payoffs`, { method: 'POST', headers: { ...FORM, Cookie: admin }, body: form({ status: 'complete', notes: 'Payoffs received <b>today</b>' }) });
  assert.equal(r.status, 303); assert.match(r.headers.get('location'), /#tc$/);
  const row = (await ctx.db.query("SELECT * FROM tc_milestones WHERE deal_id = ? AND key = 'alta_payoffs'", [seeded.novation.id]))[0];
  assert.equal(row.status, 'complete'); assert.equal(row.notes, 'Payoffs received <b>today</b>'); assert.equal(row.updated_by, 'esther@example.com');
  for (const st of ['pending', 'in_progress', 'blocked', 'complete']) {
    assert.equal((await req(`/deal-room/${slug}/milestones/alta_payoffs`, { method: 'POST', headers: { ...FORM, Cookie: admin }, body: form({ status: st, notes: st }) })).status, 303, st);
  }
  assert.equal((await req(`/deal-room/${slug}/milestones/alta_payoffs`, { method: 'POST', headers: { ...FORM, Cookie: admin }, body: form({ status: 'done', notes: '' }) })).status, 400);
  assert.equal((await req(`/deal-room/${slug}/milestones/not_a_key`, { method: 'POST', headers: { ...FORM, Cookie: admin }, body: form({ status: 'complete' }) })).status, 400);
  // JV partners see the result (escaped) but get no editor and cannot post to the endpoint
  const jv = await login('novation.partner@example.com');
  const jvHtml = await (await req('/deal-room/' + slug, as(jv))).text();
  assert.match(jvHtml, /complete<\/span>/i); assert.doesNotMatch(jvHtml, /dr-ms-edit/); assert.doesNotMatch(jvHtml, /<b>today<\/b>/);
  assert.equal((await req(`/deal-room/${slug}/milestones/alta_payoffs`, { method: 'POST', headers: { ...FORM, Cookie: jv }, body: form({ status: 'blocked' }) })).status, 404);
  assert.equal((await req(`/deal-room/${slug}/milestones/alta_payoffs`, { method: 'POST', headers: { ...FORM }, body: form({ status: 'blocked' }) })).status, 303, 'logged out redirects to login');
});

test('GHL sync stores the assigned dispo rep (email lowercased)', async () => {
  const payload = { opportunity_id: 'opp-rep-1', pipeline_id: 'FdrX2oRqM9wm5j3Mg6UL', email: 'rep.test@example.com', property_address: '77 Rep Way', assigned_dispo_rep_email: 'Marcus@Example.com', assigned_dispo_rep_name: 'Marcus' };
  const r = await req('/api/webhooks/ghl/deal-sync', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-deal-room-secret': GHL_SECRET }, body: JSON.stringify(payload) });
  assert.equal(r.status, 201);
  const d = (await ctx.db.query("SELECT * FROM deals WHERE ghl_opportunity_id = 'opp-rep-1'"))[0];
  assert.equal(d.assigned_dispo_rep_email, 'marcus@example.com'); assert.equal(d.assigned_dispo_rep_name, 'Marcus');
  const cookie = await login('marcus@example.com');
  assert.equal((await req('/deal-room/' + d.slug, as(cookie))).status, 200);
});

const ghl = (body) => req('/api/webhooks/ghl/deal-sync', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-deal-room-secret': GHL_SECRET }, body: JSON.stringify(body) });
const counter = (html, key) => { const m = new RegExp('data-counter="' + key + '">([\\d,]+)<').exec(html); return m && Number(m[1].replace(/,/g, '')); };
const summaryOf = async (cookie) => (await req('/deal-room/master/summary.json', as(cookie))).json();

test('all 4 exit types: GHL (labels + pipelines), bot API, DB constraint', async () => {
  ctx.config.ghlCreativePipelineId = 'PL-CREATIVE'; ctx.config.ghlWholetailPipelineId = 'PL-WHOLETAIL'; ctx.config.ghlCashPipelineId = 'PL-CASH';
  const base = { email: 'exits@example.com', property_address: '1 Exit Way' };
  const cases = [['x-cash', { exit_type: 'Cash' }, 'cash'], ['x-nov', { exit_type: 'Novations' }, 'novation'], ['x-cre', { exit_type: 'Creative' }, 'creative'],
    ['x-wt', { exit_type: 'Wholetails' }, 'wholetail'], ['x-cre2', { pipeline_id: 'PL-CREATIVE' }, 'creative'], ['x-wt2', { pipeline_id: 'PL-WHOLETAIL' }, 'wholetail'],
    ['x-cash2', { pipeline_id: 'PL-CASH' }, 'cash'], ['x-sub2', { exit_type: 'Sub2 / Seller Finance' }, 'creative']];
  for (const [id, extra, want] of cases) {
    assert.equal((await ghl({ ...base, opportunity_id: id, ...extra })).status, 201, id);
    assert.equal((await ctx.db.query('SELECT exit_type FROM deals WHERE ghl_opportunity_id = ?', [id]))[0].exit_type, want, id);
  }
  assert.equal((await ghl({ ...base, opportunity_id: 'x-bad', exit_type: 'flip' })).status, 422);
  const slug = (await ctx.db.query("SELECT slug FROM deals WHERE ghl_opportunity_id = 'x-cash'"))[0].slug;
  for (const t of ['cash', 'novation', 'creative', 'wholetail']) {
    const r = await bot(`/deals/${slug}/update`, { deal: { exit_type: t } }); assert.equal(r.status, 200); assert.equal((await r.json()).deal.exit_type, t);
  }
  assert.equal((await bot(`/deals/${slug}/update`, { deal: { exit_type: 'flip' } })).status, 400);
  for (const t of ['creative', 'wholetail']) assert.equal((await (await botGet('/deals?exit_type=' + t)).json()).deals.every((d) => d.exit_type === t), true);
  await assert.rejects(ctx.db.run("UPDATE deals SET exit_type = 'flip' WHERE slug = ?", [slug]), 'DB CHECK rejects unknown exit types');
});

test('in_escrow: auto from stage / buyer_contract milestone, settable via GHL + bot; Title Open / Not Open', async () => {
  const mk = (id, extra = {}) => ghl({ opportunity_id: id, email: 'escrow@example.com', property_address: id + ' Escrow Rd', exit_type: 'cash', ...extra });
  const status = async (id) => (await (await botGet('/deals/' + (await ctx.db.query('SELECT slug FROM deals WHERE ghl_opportunity_id = ?', [id]))[0].slug)).json()).status;
  await mk('esc-1', { stage: 'Marketing Live' });
  let st = await status('esc-1'); assert.equal(st.in_escrow_effective, false); assert.equal(st.title_open, false, 'visible from Day 1 with title not open');
  for (const stage of ['Under Contract', 'In Escrow', 'Clear to Close']) { await mk('esc-1', { stage }); assert.equal((await status('esc-1')).in_escrow_effective, true, stage); }
  await mk('esc-2', { stage: 'Marketing Live' });
  const slug2 = (await ctx.db.query("SELECT slug FROM deals WHERE ghl_opportunity_id = 'esc-2'"))[0].slug;
  await bot(`/deals/${slug2}/update`, { milestones: [{ key: 'buyer_contract', status: 'complete' }] });
  assert.equal((await status('esc-2')).in_escrow_effective, true, 'buyer_contract complete');
  await bot(`/deals/${slug2}/update`, { milestones: [{ key: 'buyer_contract', status: 'pending' }] });
  assert.equal((await status('esc-2')).in_escrow_effective, false);
  await mk('esc-2', { in_escrow: 'true' }); assert.equal((await status('esc-2')).in_escrow_effective, true, 'GHL flag');
  await bot(`/deals/${slug2}/update`, { deal: { in_escrow: false } }); assert.equal((await status('esc-2')).in_escrow_effective, false, 'bot clears flag');
  await bot(`/deals/${slug2}/update`, { deal: { in_escrow: true } }); assert.equal((await status('esc-2')).in_escrow_effective, true, 'bot sets flag');
  // title
  assert.equal((await status('esc-2')).title_open, false);
  await bot(`/deals/${slug2}/update`, { milestones: [{ key: 'title_opened', status: 'complete' }] }); assert.equal((await status('esc-2')).title_open, true);
  await bot(`/deals/${slug2}/update`, { milestones: [{ key: 'title_opened', status: 'pending' }] }); assert.equal((await status('esc-2')).title_open, false);
  await mk('esc-2', { title_opened_date: '2027-01-02' }); assert.equal((await status('esc-2')).title_open, true, 'title date');
  // badges render on the deal page
  const admin = await login('esther@example.com');
  assert.match(await (await req('/deal-room/' + slug2, as(admin))).text(), /dr-badge-title-open">Title Open<[\s\S]*dr-badge-escrow">In Escrow</);
  const notOpen = (await ctx.db.query("SELECT slug FROM deals WHERE ghl_opportunity_id = 'esc-1'"))[0].slug;
  assert.match(await (await req('/deal-room/' + notOpen, as(admin))).text(), /dr-badge-title-not">Title Not Open</);
});

test('Deal Board (admin): live counters, table + cards, filters, links', async () => {
  const admin = await login('joey@example.com');
  const html = await (await req('/deal-room', as(admin))).text();
  assert.match(html, /My Live Deal Board/);
  const sum = await summaryOf(admin);
  const dbCount = async (sql) => Number((await ctx.db.query(sql))[0].n);
  assert.equal(sum.total, await dbCount('SELECT COUNT(*) AS n FROM deals'));
  for (const t of ['cash', 'novation', 'creative', 'wholetail']) assert.equal(sum[t], await dbCount(`SELECT COUNT(*) AS n FROM deals WHERE exit_type = '${t}'`), t);
  for (const k of ['cash', 'novation', 'creative', 'wholetail', 'in_escrow', 'title_not_open', 'coe_alerts']) assert.equal(counter(html, k), sum[k], 'strip ' + k);
  assert.ok(sum.creative >= 1 && sum.wholetail >= 1 && sum.coe_alerts >= 1 && sum.title_not_open >= 1 && sum.in_escrow >= 2);
  for (const label of ['Cash', 'Novations', 'Creative', 'Wholetails', 'In Escrow', 'Title Not Open', '5-Day COE Alerts']) assert.ok(html.includes(`dr-sum-label">${label}<`), label);
  for (const col of ['Property', 'Exit', 'Stage', 'DSM', 'Title / Status', 'Dual COE', 'Outreach']) assert.ok(html.includes(`<th>${col}</th>`), col);
  assert.match(html, /class="dr-table-wrap"/); assert.match(html, /class="dr-master-cards"/);
  assert.match(html, new RegExp(`<a class="dr-prop" href="/deal-room/${seeded.creative.slug}">`));
  assert.match(html, /dr-badge-creative">Creative</); assert.match(html, /dr-badge-wholetail">Wholetails</);
  assert.match(html, /<option value="creative">Creative</); assert.match(html, /<option value="wholetail">Wholetails</); assert.match(html, /Working \/ Pre-Title/);
  const rowFor = (h, addr) => { const i = h.indexOf(addr); return i < 0 ? '' : h.slice(h.lastIndexOf('<tr', i), h.indexOf('</tr>', i)); };
  const cre = rowFor(html, '789 Sample Sub2 Ln'); assert.match(cre, /Title Not Open/); assert.match(cre, /\bMarcus\b/); assert.match(cre, /<strong>60<\/strong> texts/);
  const wt = rowFor(html, '321 Example Wholetail Ct'); assert.match(wt, /Title Open/); assert.match(wt, /In Escrow/); assert.match(wt, /Dana/);
  const nov = rowFor(html, '456 Example Maple Ave'); assert.match(nov, /5-Day/); assert.match(nov, /JV\/Buyer/);
  // filters
  const f = async (qs) => (await req('/deal-room?' + qs, as(admin))).text().then((h) => h.slice(h.indexOf('<tbody>'), h.indexOf('</tbody>')));
  let t = await f('exit_type=creative'); assert.match(t, /789 Sample Sub2/); assert.doesNotMatch(t, /123 Sample Oak|456 Example|321 Example/);
  t = await f('exit_type=wholetail'); assert.match(t, /321 Example/); assert.doesNotMatch(t, /789 Sample/);
  t = await f('exit_type=cash'); assert.match(t, /123 Sample Oak/); assert.doesNotMatch(t, /789 Sample|456 Example/);
  t = await f('status=escrow'); assert.match(t, /321 Example/); assert.match(t, /456 Example/); assert.doesNotMatch(t, /789 Sample/);
  t = await f('status=working'); assert.match(t, /789 Sample/); assert.doesNotMatch(t, /321 Example|456 Example/);
  t = await f('exit_type=creative&status=escrow'); assert.doesNotMatch(t, /<tr/);
  t = await f('title=not_open'); assert.match(t, /789 Sample/); assert.doesNotMatch(t, /321 Example/);
  t = await f('alert=coe'); assert.match(t, /456 Example/); assert.doesNotMatch(t, /789 Sample|321 Example/);
  // urgent first: the 5-day-alert deal sorts above the others
  const all = await (await req('/deal-room', as(admin))).text();
  assert.ok(all.indexOf('456 Example Maple Ave') < all.indexOf('789 Sample Sub2 Ln'));
  // company-wide for admins, full rep filter
  t = await f('rep=Dana'); assert.match(t, /456 Example/); assert.match(t, /321 Example/); assert.doesNotMatch(t, /123 Sample|789 Sample/);
});

test('Deal Board isolation: reps see only their assigned deals across all 4 exits; JV partners only their own', async () => {
  const marcus = await login('marcus@example.com');
  const mh = await (await req('/deal-room', as(marcus))).text();
  const mroom = await (await req('/deal-room/' + seeded.cash.slug, as(marcus))).text();
  assert.match(mroom, /Team Communication Quick Reminder/); // DSM sees reminder
  assert.match(mroom, /<h4 class="dr-team-reminder-sub">Slack<\/h4>/); assert.match(mroom, /<h4 class="dr-team-reminder-sub">Deal Room<\/h4>/);
  assert.match(mroom, /Internal note unchecked: posts directly to the JV partner and emails them\./);
  assert.match(mh, /123 Sample Oak/); assert.match(mh, /789 Sample Sub2/); assert.doesNotMatch(mh, /456 Example Maple|321 Example Wholetail/);
  const ms = await summaryOf(marcus);
  const expectFor = async (email, name) => {
    const rows = await ctx.db.query("SELECT exit_type, COUNT(*) AS n FROM deals WHERE LOWER(COALESCE(assigned_dispo_rep_email,'')) = ? OR LOWER(COALESCE(assigned_dispo_rep_name,'')) = ? GROUP BY exit_type", [email, name]);
    const o = { cash: 0, novation: 0, creative: 0, wholetail: 0 }; rows.forEach((r) => { o[r.exit_type] = Number(r.n); }); return o;
  };
  const em = await expectFor('marcus@example.com', 'marcus');
  assert.deepEqual({ cash: ms.cash, novation: ms.novation, creative: ms.creative, wholetail: ms.wholetail }, em);
  assert.ok(ms.cash >= 1 && ms.creative >= 1); assert.equal(ms.wholetail, 0); assert.equal(ms.total, em.cash + em.novation + em.creative + em.wholetail);
  assert.equal(counter(mh, 'creative'), ms.creative); assert.equal(counter(mh, 'novation'), ms.novation);
  assert.doesNotMatch(mh, /name="rep"/, 'reps get no rep filter');
  assert.doesNotMatch(await (await req('/deal-room?rep=Dana', as(marcus))).text(), /456 Example Maple/, 'rep param ignored for reps');
  for (const slug of [seeded.novation.slug, seeded.wholetail.slug]) assert.equal((await req('/deal-room/' + slug, as(marcus))).status, 404, slug);
  const dana = await login('dana@example.com');
  const ds = await summaryOf(dana);
  const ed = await expectFor('dana@example.com', 'dana');
  assert.deepEqual({ cash: ds.cash, novation: ds.novation, creative: ds.creative, wholetail: ds.wholetail }, ed);
  assert.equal(ds.cash, 0); assert.equal(ds.creative, 0); assert.ok(ds.novation >= 1 && ds.wholetail >= 1); assert.ok(ds.in_escrow >= 2);
  assert.equal((await req('/deal-room/' + seeded.creative.slug, as(dana))).status, 404);
  assert.equal((await req('/deal-room/' + seeded.cash.slug, as(dana))).status, 404);
  // JV partner: own deal only, no master sheet, no team-only data
  const jv = await login('creative.partner@example.com');
  assert.equal((await req('/deal-room', as(jv))).headers.get('location'), '/deal-room/' + seeded.creative.slug);
  assert.equal((await req('/deal-room/master/summary.json', as(jv))).status, 404);
  const room = await (await req('/deal-room/' + seeded.creative.slug, as(jv))).text();
  assert.match(room, /dr-badge-creative">Creative</); assert.match(room, /Title Not Open/); assert.doesNotMatch(room, /Master Sheet|Deal Board|dr-master-table/);
  for (const slug of [seeded.cash.slug, seeded.novation.slug, seeded.wholetail.slug]) assert.equal((await req('/deal-room/' + slug, as(jv))).status, 404, slug);
  const wjv = await login('wholetail.partner@example.com');
  assert.equal((await req('/deal-room/' + seeded.creative.slug, as(wjv))).status, 404);
  // admin sees the full company sheet; unauthenticated gets nothing
  const admin = await login('esther@example.com');
  assert.equal((await summaryOf(admin)).total, Number((await ctx.db.query('SELECT COUNT(*) AS n FROM deals'))[0].n));
  assert.equal((await req('/deal-room/master/summary.json')).status, 303);
});

test('login rate limits: per email and per IP', async () => {
  const send = (email) => req('/deal-room/auth/request', { method: 'POST', headers: FORM, body: form({ email }) });
  await ghl({ opportunity_id: 'rl-1', email: 'ratelimit@example.com', property_address: '5 Limit St', exit_type: 'cash' }); // fresh email = fresh counter
  ctx.config.loginEmailLimit = 2;
  const before = ctx.mailer.outbox.length;
  for (let i = 0; i < 4; i++) assert.equal((await send('ratelimit@example.com')).status, 200, 'same neutral response every time');
  assert.equal(ctx.mailer.outbox.slice(before).filter((m) => m.to === 'ratelimit@example.com').length, 2, 'only 2 links sent');
  ctx.config.loginEmailLimit = 1000; ctx.config.loginIpLimit = 1;
  await send('ip-a@example.com');
  assert.equal((await send('ip-b@example.com')).status, 429);
  ctx.config.loginIpLimit = 1000;
});

test('Panel 2 shows DSM name + CRM phone only; Panel 4 title; no personal emails to JV', async () => {
  const cookie = await login('cash.partner@example.com');
  const html = await (await req('/deal-room/' + seeded.cash.slug, as(cookie))).text();
  assert.match(html, /Dispo Success Manager:<\/strong> Marcus/);
  assert.doesNotMatch(html, /Team Communication Quick Reminder|team-reminder|#deal-&lt;address&gt;|!jv/); // never shown to JV partners
  assert.match(html, /\(470\) 942-2958/);
  assert.match(html, /dispo@lschomeinvestments\.org/);
  assert.match(html, /<h2 id="p4h" class="dr-h2">JV Partner Guide &amp; Resources<\/h2>/);
  assert.doesNotMatch(html, /team@lschomeinvestments\.org/);
  assert.match(html, /streamyard\.com\/nfztd44z4f/);
  assert.doesNotMatch(html, /ping ping|dispo rep|disposition rep/i);
  for (const e of ['joey@example.com', 'esther@example.com', 'marcus@example.com', 'dana@example.com']) assert.ok(!html.toLowerCase().includes(e), 'leaked ' + e);
  const j = await (await req(`/deal-room/${seeded.cash.slug}/messages.json`, as(cookie))).text();
  assert.ok(!/marcus@example|dana@example|joey@example|esther@example/i.test(j));
});

test('Panel 4 title: "How to JV a Novation" only on Novations; others get "JV Partner Guide & Resources"', async () => {
  const cases = [['novation.partner@example.com', 'novation', 'How to JV a Novation'], ['creative.partner@example.com', 'creative', 'JV Partner Guide &amp; Resources'],
    ['wholetail.partner@example.com', 'wholetail', 'JV Partner Guide &amp; Resources']];
  for (const [email, key, title] of cases) {
    const cookie = await login(email);
    const html = await (await req('/deal-room/' + seeded[key].slug, as(cookie))).text();
    assert.ok(html.includes(`<h2 id="p4h" class="dr-h2">${title}</h2>`), key + ' panel 4 title');
    assert.doesNotMatch(html, /team@lschomeinvestments\.org/);
    assert.match(html, /dispo@lschomeinvestments\.org/);
  }
});

test('Assigned DSM Calls tile falls back to the deal record DSM when no report names a rep', async () => {
  const cookie = await login('wholetail.partner@example.com');
  const html = await (await req('/deal-room/' + seeded.wholetail.slug, as(cookie))).text();
  assert.match(html, /Assigned DSM: Dana/);
  assert.doesNotMatch(html, /Assigned DSM Calls[\s\S]{0,200}Not assigned yet/);
});

test('missing /deal-room/assets/* is 404 (not 500); real assets 200; traversal is blocked', async () => {
  assert.equal((await req('/deal-room/assets/does-not-exist.js')).status, 404);
  assert.equal((await req('/deal-room/assets/nope/deeper/x.css')).status, 404);
  assert.equal((await req('/deal-room/assets/deal-room.css')).status, 200);
  for (const p of ['/deal-room/assets/../src/server.js', '/deal-room/assets/%2e%2e/src/server.js', '/deal-room/assets/..%2fsrc%2fserver.js', '/deal-room/assets/%00']) {
    const r = await req(p); assert.ok([400, 403, 404].includes(r.status), p + ' -> ' + r.status);
    assert.doesNotMatch(await r.text(), /createApp|require\(/);
  }
});


'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../src/server');
const { createSlack } = require('../src/slack');

const SECRET = 'ghl-sc-secret';
let app, ctx, close, server, base, calls;
before(async () => {
  ({ app, ctx, close } = await createApp({
    sqlitePath: ':memory:', databaseUrl: '', apiKey: 'k', sessionSecret: 's', ghlSecret: SECRET, adminEmails: ['joey@example.com'],
    isProd: false, notifyThrottleMs: 0, sendWelcome: false, slackBotToken: 'xoxb-test', slackAutoCreate: true,
  }));
  server = await new Promise((r) => { const s = app.listen(0, '127.0.0.1', () => r(s)); });
  base = `http://127.0.0.1:${server.address().port}`;
  calls = [];
  let n = 0;
  const stub = createSlack(ctx.config, { api: async (method, body) => {
    calls.push({ method, body });
    if (method === 'conversations.create') { n += 1; return { ok: true, channel: { id: 'C' + String(n).padStart(4, '0') } }; }
    if (method === 'conversations.archive') return stub.archiveResult || { ok: true };
    return { ok: true };
  } });
  Object.assign(ctx.slack, stub); // domain + routes hold this same object
  ctx.slack.stub = stub;
});
after(async () => { server.close(); await close(); });

const ghl = (body) => fetch(base + '/api/webhooks/ghl/deal-sync', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-deal-room-secret': SECRET }, body: JSON.stringify(body) });
const bot = (path, body = {}) => fetch(base + '/api/bot' + path, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer k' }, body: JSON.stringify(body) });
const row = async (opp) => (await ctx.db.query('SELECT * FROM deals WHERE ghl_opportunity_id = ?', [opp]))[0];
const payload = (opp, extra = {}) => ({ opportunity_id: opp, email: opp + '@example.com', property_address: opp + ' Chan St', exit_type: 'cash', stage: 'Marketing Live', ...extra });
const count = (m) => calls.filter((c) => c.method === m).length;

test('GHL sync creates the channel for active deals, invites on reassignment, skips closed stages', async () => {
  calls.length = 0;
  assert.equal((await ghl(payload('ch-1', { assigned_dispo_rep_email: 'saadehmo@gmail.com' }))).status, 201);
  const d = await row('ch-1');
  assert.match(d.slack_channel_id, /^C\d{4}$/);
  assert.equal(count('conversations.create'), 1);
  const inv = calls.find((c) => c.method === 'conversations.invite');
  assert.ok(inv && inv.body.users.includes('U0AV63PBAHK'), 'assigned DSM invited');

  // rep reassigned: no new channel, DSM invited into the existing one
  calls.length = 0;
  assert.equal((await ghl(payload('ch-1', { assigned_dispo_rep_email: 'kevin4stevens@gmail.com' }))).status, 200);
  assert.equal(count('conversations.create'), 0);
  const inv2 = calls.find((c) => c.method === 'conversations.invite');
  assert.equal(inv2.body.channel, d.slack_channel_id); assert.ok(inv2.body.users.includes('U0B8KKGGT7D'));

  // closed stage: nothing created
  calls.length = 0;
  assert.equal((await ghl(payload('ch-closed', { stage: 'Closed & Funded' }))).status, 201);
  assert.equal(count('conversations.create'), 0); assert.equal((await row('ch-closed')).slack_channel_id, null);

  // bot update of an active deal with no channel creates one
  assert.equal((await ghl(payload('ch-bot'))).status, 201);
  await ctx.db.run('UPDATE deals SET slack_channel_id = NULL WHERE ghl_opportunity_id = ?', ['ch-bot']);
  calls.length = 0;
  assert.equal((await bot('/deals/' + (await row('ch-bot')).id + '/update', { deal: { stage: 'Under Contract' } })).status, 200);
  assert.equal(count('conversations.create'), 1);
});

test('backfill: only active deals without a channel, sequential, idempotent, authenticated endpoint', async () => {
  for (const o of ['bf-1', 'bf-2']) await ghl(payload(o));
  await ghl(payload('bf-dead', { stage: 'Dead' }));
  await ctx.db.run("UPDATE deals SET slack_channel_id = NULL WHERE ghl_opportunity_id IN ('bf-1','bf-2')");
  calls.length = 0;
  assert.equal((await fetch(base + '/api/bot/slack/backfill-channels', { method: 'POST' })).status, 401);
  const t0 = Date.now();
  const r = await ctx.domain.backfillSlackChannels({ delayMs: 60 });
  assert.ok(Date.now() - t0 >= 55, 'delay between calls');
  const ids = (await ctx.db.query("SELECT ghl_opportunity_id o, slack_channel_id c FROM deals WHERE ghl_opportunity_id IN ('bf-1','bf-2','bf-dead')"));
  assert.equal(r.created, 2); assert.equal(ids.find((x) => x.o === 'bf-dead').c, null);
  assert.ok(ids.filter((x) => x.o !== 'bf-dead').every((x) => x.c));
  const again = await bot('/slack/backfill-channels'); const j = await again.json();
  assert.equal(again.status, 200); assert.equal(j.created, 0); // idempotent: nothing left to create
});

test('10-day archive sweep: Closed & Funded only, posts notice, stamps slack_archived_at, tolerates missing_scope, clears on reopen', async () => {
  await ghl(payload('ar-1')); await ghl(payload('ar-2')); await ghl(payload('ar-dead')); await ghl(payload('ar-new'));
  const old = new Date(Date.now() - 11 * 864e5).toISOString(); const recent = new Date(Date.now() - 5 * 864e5).toISOString();
  await ctx.db.run("UPDATE deals SET stage = 'Closed & Funded', closed_at = ? WHERE ghl_opportunity_id IN ('ar-1','ar-2')", [old]);
  await ctx.db.run("UPDATE deals SET stage = 'Dead', closed_at = ? WHERE ghl_opportunity_id = 'ar-dead'", [old]);
  await ctx.db.run("UPDATE deals SET stage = 'Closed & Funded', closed_at = ? WHERE ghl_opportunity_id = 'ar-new'", [recent]);

  assert.equal((await fetch(base + '/api/bot/slack/archive-sweep', { method: 'POST' })).status, 401);
  // missing_scope: no crash, nothing stamped
  ctx.slack.stub.archiveResult = { ok: false, error: 'missing_scope' };
  calls.length = 0;
  let r = await ctx.domain.archiveSlackSweep({ delayMs: 0 });
  assert.equal(r.archived, 0); assert.ok(r.failed >= 2);
  assert.equal((await row('ar-1')).slack_archived_at, null);

  // success + already_archived both stamp
  ctx.slack.stub.archiveResult = { ok: true };
  calls.length = 0;
  r = await (await bot('/slack/archive-sweep')).json();
  assert.equal(r.archived, 2);
  const posts = calls.filter((c) => c.method === 'chat.postMessage');
  assert.ok(posts.some((p) => p.body.text === 'This deal closed 10 days ago \u2014 archiving this channel to keep Slack clean. All message history stays searchable.'));
  assert.ok((await row('ar-1')).slack_archived_at && (await row('ar-2')).slack_archived_at);
  assert.equal((await row('ar-dead')).slack_archived_at, null, 'Dead never archives');
  assert.equal((await row('ar-new')).slack_archived_at, null, 'under 10 days never archives');

  // idempotent: already stamped deals are skipped
  calls.length = 0; r = await ctx.domain.archiveSlackSweep({ delayMs: 0 });
  assert.equal(r.checked, 0); assert.equal(count('conversations.archive'), 0);

  // already_archived counts as done
  await ctx.db.run("UPDATE deals SET slack_archived_at = NULL WHERE ghl_opportunity_id = 'ar-1'");
  ctx.slack.stub.archiveResult = { ok: false, error: 'already_archived' };
  r = await ctx.domain.archiveSlackSweep({ delayMs: 0 }); assert.equal(r.archived, 1);

  // reopening clears the stamp (GHL path)
  assert.equal((await ghl(payload('ar-1', { stage: 'Under Contract' }))).status, 200);
  assert.equal((await row('ar-1')).slack_archived_at, null);
  // ...and via the bot path
  assert.equal((await bot('/deals/' + (await row('ar-2')).id + '/update', { deal: { stage: 'Marketing Live' } })).status, 200);
  assert.equal((await row('ar-2')).slack_archived_at, null);
});

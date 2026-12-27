'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../src/server');

let app, ctx, close, server, base;
const H48 = 48 * 3600 * 1000;
before(async () => {
  ({ app, ctx, close } = await createApp({
    sqlitePath: ':memory:', databaseUrl: '', apiKey: 'k', sessionSecret: 's', adminEmails: ['joey@example.com'],
    isProd: false, notifyThrottleMs: 0, sendWelcome: false, loginIpLimit: 1000, loginEmailLimit: 1000,
  }));
  server = await new Promise((r) => { const s = app.listen(0, '127.0.0.1', () => r(s)); });
  base = `http://127.0.0.1:${server.address().port}`;
  ctx.config.baseUrl = base;
});
after(async () => { server.close(); await close(); });

const FORM = { 'Content-Type': 'application/x-www-form-urlencoded' };
const req = (path, opts = {}) => fetch(base + path, { redirect: 'manual', ...opts, headers: { Origin: base, ...(opts.headers || {}) } });
async function login(email) {
  const before = ctx.mailer.outbox.length;
  await req('/deal-room/auth/request', { method: 'POST', headers: FORM, body: new URLSearchParams({ email }).toString() });
  const mail = ctx.mailer.outbox.slice(before).find((m) => m.to === email);
  const token = decodeURIComponent(/token=([^\s&]+)/.exec(mail.text)[1]);
  const v = await req('/deal-room/auth/verify', { method: 'POST', headers: FORM, body: new URLSearchParams({ token }).toString() });
  assert.equal(v.status, 303);
  return v.headers.get('set-cookie').split(';')[0];
}
const get = async (path, cookie) => (await req(path, { headers: { Cookie: cookie } })).text();
const PARTNER = { email: 'archive.partner@example.com', name: 'Archive Partner' };
const mk = (id, address, stage) => ctx.domain.upsertDeal({ ghl_opportunity_id: id, property_address: address, exit_type: 'cash', stage }, { partner: PARTNER });

test('isClosedStage / isArchivedDeal helpers', () => {
  const d = ctx.domain;
  for (const s of ['Closed & Funded', 'closed and funded', 'Terminated', 'Dead', 'Funded']) assert.ok(d.isClosedStage(s), s);
  for (const s of ['Marketing Live', 'Under Contract', '', null]) assert.ok(!d.isClosedStage(s), String(s));
  const now = Date.now();
  assert.equal(d.isArchivedDeal({ stage: 'Closed & Funded', closed_at: new Date(now - H48 + 60000).toISOString() }, now), false);
  assert.equal(d.isArchivedDeal({ stage: 'Closed & Funded', closed_at: new Date(now - H48).toISOString() }, now), true);
  assert.equal(d.isArchivedDeal({ stage: 'Dead', closed_at: null, updated_at: new Date(now - H48 - 1000).toISOString() }, now), true, 'falls back to updated_at');
  assert.equal(d.isArchivedDeal({ stage: 'Marketing Live', closed_at: new Date(now - 10 * H48).toISOString() }, now), false);
});

test('Closed & Funded: stays on the board 48h, then archives; moving back to active restores it', async () => {
  const admin = await login('joey@example.com');
  await mk('arch-live', '1 Live Active Rd', 'Marketing Live');
  const { deal } = await mk('arch-1', '2 Closing Archive Ln', 'Closed & Funded');
  assert.ok(deal.closed_at, 'closed_at set on close');
  const firstClosedAt = deal.closed_at;
  const jv = await login(PARTNER.email);

  // first 48 hours: still on the active board and counted
  let html = await get('/deal-room', admin);
  assert.match(html, /2 Closing Archive Ln/); assert.match(html, /Closed \/ Archived \(0\)/);
  const sumFresh = await (await req('/deal-room/master/summary.json', { headers: { Cookie: admin } })).json();

  // re-saving the same closed stage must not reset the clock
  const again = (await mk('arch-1', '2 Closing Archive Ln', 'Closed & Funded')).deal;
  assert.equal(again.closed_at, firstClosedAt);

  // > 48 hours: drops off the active board and counters, appears under Closed / Archived
  await ctx.db.run('UPDATE deals SET closed_at = ? WHERE id = ?', [new Date(Date.now() - H48 - 5000).toISOString(), deal.id]);
  html = await get('/deal-room', admin);
  assert.doesNotMatch(html, /2 Closing Archive Ln/); assert.match(html, /1 Live Active Rd/);
  assert.match(html, /Closed \/ Archived \(1\)/);
  const sumNow = await (await req('/deal-room/master/summary.json', { headers: { Cookie: admin } })).json();
  assert.equal(sumNow.total, sumFresh.total - 1); assert.equal(sumNow.cash, sumFresh.cash - 1);
  const arch = await get('/deal-room?view=archived', admin);
  assert.match(arch, /2 Closing Archive Ln/); assert.doesNotMatch(arch, /1 Live Active Rd/);

  // JV partner: active list + archived tab; direct link still works
  const jvHome = await get('/deal-room', jv);
  assert.match(jvHome, /1 Live Active Rd/); assert.doesNotMatch(jvHome, /2 Closing Archive Ln/); assert.match(jvHome, /Closed \/ Archived \(1\)/);
  assert.match(await get('/deal-room?view=archived', jv), /2 Closing Archive Ln/);
  const direct = await req('/deal-room/' + deal.slug, { headers: { Cookie: jv } });
  assert.equal(direct.status, 200); assert.match(await direct.text(), /2 Closing Archive Ln/);
  assert.equal((await req('/deal-room/' + deal.slug, { headers: { Cookie: admin } })).status, 200);

  // back to an active stage clears closed_at and returns it to the board
  const back = (await mk('arch-1', '2 Closing Archive Ln', 'Marketing Live')).deal;
  assert.equal(back.closed_at, null);
  html = await get('/deal-room', admin);
  assert.match(html, /2 Closing Archive Ln/); assert.match(html, /Closed \/ Archived \(0\)/);

  // bot/stage-update path sets and clears it too
  await ctx.domain.applyBotUpdate(back, { deal: { stage: 'Terminated' } });
  assert.ok((await ctx.db.query('SELECT closed_at FROM deals WHERE id = ?', [deal.id]))[0].closed_at);
  await ctx.domain.applyBotUpdate(back, { deal: { stage: 'Under Contract' } });
  assert.equal((await ctx.db.query('SELECT closed_at FROM deals WHERE id = ?', [deal.id]))[0].closed_at, null);
});

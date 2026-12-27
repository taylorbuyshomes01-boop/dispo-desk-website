'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../src/server');
const { extractMilestones, normMilestoneStatus, TC_FIELDS } = require('../src/routes/ghl');

const SECRET = 'ghl-ms-secret';
let app, ctx, close, server, base;
before(async () => {
  ({ app, ctx, close } = await createApp({
    sqlitePath: ':memory:', databaseUrl: '', apiKey: 'k', sessionSecret: 's', ghlSecret: SECRET, adminEmails: ['joey@example.com'],
    isProd: false, notifyThrottleMs: 0, sendWelcome: false,
  }));
  server = await new Promise((r) => { const s = app.listen(0, '127.0.0.1', () => r(s)); });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => { server.close(); await close(); });

const send = (body) => fetch(base + '/api/webhooks/ghl/deal-sync', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-deal-room-secret': SECRET }, body: JSON.stringify(body) });
const BASE = { exit_type: 'cash', email: 'ms@example.com' };
const rows = async (opp) => {
  const d = (await ctx.db.query('SELECT id FROM deals WHERE ghl_opportunity_id = ?', [opp]))[0];
  const list = await ctx.db.query('SELECT * FROM tc_milestones WHERE deal_id = ?', [d.id]);
  return Object.fromEntries(list.map((m) => [m.key, m]));
};

test('status normalization', () => {
  assert.equal(normMilestoneStatus('In Progress'), 'in_progress');
  assert.equal(normMilestoneStatus(' COMPLETE '), 'complete');
  assert.equal(normMilestoneStatus('Blocked'), 'blocked');
  assert.equal(normMilestoneStatus('Pending'), 'pending');
  assert.equal(normMilestoneStatus(''), undefined);
  assert.equal(normMilestoneStatus('   '), undefined);
  assert.equal(normMilestoneStatus('banana'), undefined);
  assert.equal(normMilestoneStatus(null), undefined);
});

test('all 8 keys sync via every payload shape (key, prefix, customData, opportunity, id, label)', async () => {
  const keys = Object.keys(TC_FIELDS);
  assert.equal(keys.length, 8);
  // top-level with opportunity. prefix
  const top = {}; keys.forEach((k) => { top['opportunity.' + TC_FIELDS[k].field] = 'Complete'; });
  assert.deepEqual(Object.keys(extractMilestones(top)).sort(), keys.slice().sort());
  // customData, bare names, mixed case
  const cd = {}; keys.forEach((k) => { cd[TC_FIELDS[k].field] = 'In Progress'; });
  assert.ok(Object.values(extractMilestones({ customData: cd })).every((v) => v === 'in_progress'));
  assert.equal(Object.keys(extractMilestones({ opportunity: cd })).length, 8);
  // customFields array by id and by label
  const byId = keys.map((k) => ({ id: TC_FIELDS[k].id, fieldValue: 'Blocked' }));
  assert.ok(Object.values(extractMilestones({ customFields: byId })).every((v) => v === 'blocked'));
  const byLabel = keys.map((k) => ({ name: 'opportunity.' + TC_FIELDS[k].field, value: 'Pending' }));
  assert.equal(Object.keys(extractMilestones({ customFields: byLabel })).length, 8);

  // end to end through the webhook, all 8 -> DB
  const payload = { ...BASE, opportunity_id: 'ms-1', property_address: '1 Sync St', customData: cd };
  const r = await send(payload); assert.equal(r.status, 201);
  assert.equal((await r.json()).milestones_updated.length, 8);
  const m = await rows('ms-1');
  for (const k of keys) { assert.equal(m[k].status, 'in_progress', k); assert.equal(m[k].updated_by, 'ghl-sync', k); }
});

test('preserves notes, ignores blanks, writes only on change', async () => {
  const r0 = await send({ ...BASE, opportunity_id: 'ms-2', property_address: '2 Sync St', customData: { [TC_FIELDS.title_opened.field]: 'Pending' } });
  assert.equal(r0.status, 201);
  const deal = (await ctx.db.query("SELECT * FROM deals WHERE ghl_opportunity_id = 'ms-2'"))[0];
  await ctx.domain.setMilestone(deal, 'title_opened', { status: 'in_progress', notes: 'Waiting on title co.' }, 'admin@x');
  await ctx.domain.setMilestone(deal, 'buyer_contract', { status: 'complete', notes: 'Signed 1/5' }, 'admin@x');

  // blank / unset values must not overwrite existing status or notes
  const blank = await send({ ...BASE, opportunity_id: 'ms-2', property_address: '2 Sync St', customData: { [TC_FIELDS.title_opened.field]: '', [TC_FIELDS.buyer_contract.field]: '   ' }, [TC_FIELDS.jv_agreement.field]: null });
  assert.equal((await blank.json()).milestones_updated.length, 0);
  let m = await rows('ms-2');
  assert.equal(m.title_opened.status, 'in_progress'); assert.equal(m.title_opened.notes, 'Waiting on title co.'); assert.equal(m.title_opened.updated_by, 'admin@x');
  assert.equal(m.buyer_contract.status, 'complete');

  // same status again -> no write (updated_by/updated_at untouched)
  const at = m.title_opened.updated_at;
  const same = await send({ ...BASE, opportunity_id: 'ms-2', property_address: '2 Sync St', customData: { [TC_FIELDS.title_opened.field]: 'In Progress' } });
  assert.equal((await same.json()).milestones_updated.length, 0);
  m = await rows('ms-2'); assert.equal(m.title_opened.updated_by, 'admin@x'); assert.equal(m.title_opened.updated_at, at);

  // real change -> status updates, notes preserved, ghl-sync stamped
  const chg = await send({ ...BASE, opportunity_id: 'ms-2', property_address: '2 Sync St', customData: { [TC_FIELDS.title_opened.field]: 'Complete' } });
  assert.deepEqual((await chg.json()).milestones_updated, ['title_opened']);
  m = await rows('ms-2');
  assert.equal(m.title_opened.status, 'complete'); assert.equal(m.title_opened.notes, 'Waiting on title co.'); assert.equal(m.title_opened.updated_by, 'ghl-sync');
  assert.equal(m.buyer_contract.notes, 'Signed 1/5');
});

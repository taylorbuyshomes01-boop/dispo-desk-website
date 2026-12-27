'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../src/server');
const { createSlack } = require('../src/slack');

let ctx, close;
before(async () => {
  ({ ctx, close } = await createApp({
    sqlitePath: ':memory:', databaseUrl: '', apiKey: 'k', sessionSecret: 's', adminEmails: ['joey@example.com'],
    isProd: false, notifyThrottleMs: 0, sendWelcome: false, slackBotToken: '', slackAutoCreate: false,
  }));
});
after(async () => { await close(); });

const mkDeal = async (exit_type, rep) => {
  const slug = 'n-' + exit_type + '-' + Math.random().toString(36).slice(2, 7);
  const deal = await ctx.domain.upsertDeal({ ghl_opportunity_id: slug, property_address: '1 Test St', exit_type, stage: 'Intake', assigned_dispo_rep_email: rep, assigned_dispo_rep_name: rep ? 'Rep' : undefined },
    { partner: { email: slug + '@partner.example.com', name: 'P' } });
  return deal.deal || deal;
};

test('notifyTeam routes novations to team@ and everything else to dispo@, plus the assigned DSM', async () => {
  const cases = [['novation', 'team@lschomeinvestments.org'], ['cash', 'dispo@lschomeinvestments.org'],
    ['creative', 'dispo@lschomeinvestments.org'], ['wholetail', 'dispo@lschomeinvestments.org']];
  for (const [exit, inbox] of cases) {
    const deal = await mkDeal(exit, 'saadehmo@gmail.com');
    const before = ctx.mailer.outbox.length;
    assert.equal(await ctx.domain.notifyTeam(deal, 'New message'), true);
    const to = ctx.mailer.outbox.slice(before).map((m) => m.to).sort();
    assert.deepEqual(to, [inbox, 'saadehmo@gmail.com'].sort(), exit);
  }
  const noRep = await mkDeal('cash', null);
  assert.deepEqual(ctx.domain.teamRecipients(noRep), ['dispo@lschomeinvestments.org']);
  // a DSM equal to the inbox is only emailed once
  assert.deepEqual(ctx.domain.teamRecipients({ exit_type: 'cash', assigned_dispo_rep_email: 'DISPO@lschomeinvestments.org' }), ['dispo@lschomeinvestments.org']);
});

test('notifyTeam: one failing recipient never blocks the others', async () => {
  const deal = await mkDeal('novation', 'taylorbuyshomes01@gmail.com');
  const orig = ctx.mailer.send; const sent = [];
  ctx.mailer.send = async (m) => { if (m.to === 'team@lschomeinvestments.org') throw new Error('boom'); sent.push(m.to); return orig.call(ctx.mailer, m); };
  try { assert.equal(await ctx.domain.notifyTeam(deal, 'Update'), true); } finally { ctx.mailer.send = orig; }
  assert.deepEqual(sent, ['taylorbuyshomes01@gmail.com']);
});

test('@Name mentions become Slack pings; email addresses are untouched', () => {
  const slack = createSlack(ctx.config);
  const out = slack.convertMentions('Hi @Joey and @taylor, (@Esther) cc @dispo. Email joey@lschomeinvestments.org or name@dispo.com, also @moe @kevin @dakota; @nobody');
  assert.match(out, /Hi <@U08SHBCRW15> and <@U0B7KT6QZPB>, \(<@U0BKC3YF1TL>\) cc <@U0B1J6M824T>\./);
  assert.ok(out.includes('joey@lschomeinvestments.org') && out.includes('name@dispo.com'));
  assert.ok(out.includes('<@U0AV63PBAHK> <@U0B8KKGGT7D> <@U0CV7SCJ908>') && out.includes('@nobody'));
});

test('mirrorJvMessage sends pings to Slack but the stored body stays plain', async () => {
  const calls = [];
  const slack = createSlack({ ...ctx.config, slackBotToken: 'x' }, { api: async (m, b) => { calls.push([m, b]); return { ok: true }; } });
  const deal = { ...(await mkDeal('cash', null)), slack_channel_id: 'C1' };
  const msg = { body: 'ping @joey', attachment_url: null };
  assert.equal(await slack.mirrorJvMessage(ctx.db, deal, { name: 'P', email: 'p@x.com' }, msg), true);
  const post = calls.find((c) => c[0] === 'chat.postMessage')[1];
  assert.match(post.text, /ping <@U08SHBCRW15>/); assert.equal(msg.body, 'ping @joey');
  assert.ok(calls.some((c) => c[0] === 'conversations.invite'), 'existing channel gets team ensured');
});

test('ensureChannel invites the always-invite team + the assigned DSM, and recovers from name_taken', async () => {
  const calls = [];
  const api = async (m, b) => { calls.push([m, b]); if (m === 'conversations.create') return { ok: true, channel: { id: 'CNEW' } }; return { ok: true }; };
  const slack = createSlack({ ...ctx.config, slackBotToken: 'x', slackAutoCreate: true }, { api });
  const deal = await mkDeal('cash', 'kevin4stevens@gmail.com');
  assert.equal(await slack.ensureChannel(ctx.db, deal), 'CNEW');
  const inv = calls.find((c) => c[0] === 'conversations.invite')[1];
  assert.equal(inv.channel, 'CNEW');
  assert.deepEqual(inv.users.split(',').sort(), ['U08SHBCRW15', 'U0BKC3YF1TL', 'U0CV7SCJ908', 'U0B1J6M824T', 'U0B8KKGGT7D'].sort());
  assert.equal((await ctx.db.query('SELECT slack_channel_id FROM deals WHERE id = ?', [deal.id]))[0].slack_channel_id, 'CNEW');

  // Joey as DSM is deduplicated against the always-invite Joey
  assert.equal(createSlack(ctx.config).inviteIds({ assigned_dispo_rep_email: 'joey@lschomeinvestments.org' }).filter((x) => x === 'U08SHBCRW15').length, 1);

  // name_taken -> found through paginated conversations.list; batch failure -> one-by-one, nothing throws
  const calls2 = []; let listPage = 0;
  const api2 = async (m, b) => {
    calls2.push([m, b]);
    if (m === 'conversations.create') return { ok: false, error: 'name_taken' };
    if (m === 'conversations.list') { listPage++; return listPage === 1 ? { ok: true, channels: [{ id: 'COTHER', name: 'x' }], response_metadata: { next_cursor: 'p2' } } : { ok: true, channels: [{ id: 'CEXIST', name: ('deal-' + deal2.slug).toLowerCase() }], response_metadata: { next_cursor: '' } }; }
    if (m === 'conversations.invite') return b.users.includes(',') ? { ok: false, error: 'already_in_channel' } : { ok: false, error: 'cant_invite_self' };
    return { ok: true };
  };
  const slack2 = createSlack({ ...ctx.config, slackBotToken: 'x', slackAutoCreate: true }, { api: api2 });
  const deal2 = await mkDeal('novation', 'saadehmo@gmail.com');
  assert.equal(await slack2.ensureChannel(ctx.db, deal2), 'CEXIST');
  assert.equal(calls2.filter((c) => c[0] === 'conversations.list').length, 2);
  assert.equal(calls2.filter((c) => c[0] === 'conversations.invite').length, 1 + 5, 'batch then one-by-one');
});

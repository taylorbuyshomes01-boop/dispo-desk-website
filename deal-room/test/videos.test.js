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
const IDS = ['14FicTIq62i4Y6YdhHA19yr1XEa7em99E', '1qgKP_TaUp2avBUk8FICrzjNIYulbiOV1', '1zQljWsjgcOMqBe4inKhk7cXBtGOO2kaZ', '1qrV9ajwVf8m3_decjor1wFG0-jL42Wud', '11Q6jJjTU_LC4tjGuU0SudAr3sV5MSuzf', '1f1q2l2juT068Hv16KjZq1aPDfOf1ucZ_'];
const src = (id) => `src="https://drive.google.com/file/d/${id}/preview"`;

test('sign-in page embeds the welcome video; CSP allows drive frames only', async () => {
  const r = await req('/deal-room');
  const html = await r.text();
  assert.match(html, new RegExp(src(IDS[0]).replace(/[-/.]/g, '\\$&')));
  assert.match(html, /Welcome to the Dispo Desk Deal Room \(Megan\)/);
  assert.ok(!html.includes(IDS[1]), 'training videos are not on the public page');
  const csp = r.headers.get('content-security-policy');
  assert.match(csp, /frame-src https:\/\/drive\.google\.com;/);
  assert.match(csp, /script-src 'self'/); assert.match(csp, /frame-ancestors 'none'/);
});

test('deal page shows the 5 training videos for admin and JV partner, with reminder box still team-only', async () => {
  const P = { email: 'video.partner@example.com', name: 'Video Partner' };
  await ctx.domain.upsertDeal({ ghl_opportunity_id: 'vid-1', property_address: '7 Video Way', exit_type: 'cash', stage: 'Marketing Live' }, { partner: P });
  const slug = (await ctx.db.query("SELECT slug FROM deals WHERE ghl_opportunity_id = 'vid-1'"))[0].slug;
  const admin = await login('joey@example.com');
  const jv = await login(P.email);
  for (const [who, cookie] of [['admin', admin], ['jv', jv]]) {
    const html = await get('/deal-room/' + slug, cookie);
    for (const id of IDS.slice(1)) assert.ok(html.includes(src(id)), `${who} sees ${id}`);
    assert.ok(!html.includes(src(IDS[0])), 'welcome video is sign-in only');
    assert.match(html, /05 \u2014 Meet Dakota, Chief Operations Officer/); assert.match(html, /06 \u2014 Meet The Admiral, Chief of Staff/);
    assert.equal(/team-reminder/.test(html), who === 'admin');
  }
});

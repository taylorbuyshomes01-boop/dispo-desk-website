'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const { createApp } = require('../src/server');

let app, ctx, close, server, base;
before(async () => {
  ({ app, ctx, close } = await createApp({
    sqlitePath: ':memory:', databaseUrl: '', apiKey: 'k', sessionSecret: 's', adminEmails: ['joey@example.com'],
    isProd: false, notifyThrottleMs: 0, sendWelcome: false, loginIpLimit: 1000, loginEmailLimit: 1000,
  }));
  server = await new Promise((r) => { const s = app.listen(0, '127.0.0.1', () => r(s)); });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => { server.close(); await close(); });

test('sign-in page: theme bootstrap in <head>, CSP hash matches it, switch is an accessible role=switch', async () => {
  const r = await fetch(base + '/deal-room');
  const html = await r.text();
  const m = /<head>[\s\S]*?<script>([^<]+)<\/script>/.exec(html);
  assert.ok(m, 'inline theme script in head');
  assert.ok(html.indexOf(m[0]) < html.indexOf('<link rel="stylesheet"'), 'runs before stylesheets paint');
  assert.match(m[1], /dealroom-theme/);
  const hash = "'sha256-" + crypto.createHash('sha256').update(m[1]).digest('base64') + "'";
  const csp = r.headers.get('content-security-policy');
  assert.ok(csp.includes('script-src \'self\' ' + hash), 'CSP allows exactly this script');
  assert.ok(!csp.includes('unsafe-inline'));
  assert.match(html, /<html lang="en" data-theme="dark">/);
  assert.match(html, /id="dr-theme-switch" role="switch" aria-checked="true" aria-label="Toggle light or dark mode"/);
});

test('stylesheet defines dark + light palettes and the script wires up the switch', async () => {
  const css = await (await fetch(base + '/deal-room/assets/deal-room.css')).text();
  assert.match(css, /html\[data-theme="light"\] \{[^}]*--bg: #F7F7F5[^}]*--card: #FFFFFF[^}]*--border: #E3E5EA/);
  assert.match(css, /--bg: #0B0D12[^}]*--card: #12151E[^}]*--border: #232838/);
  assert.match(css, /--gold: #B8921F/);
  const js = await (await fetch(base + '/deal-room/assets/deal-room.js')).text();
  assert.match(js, /localStorage\.setItem\('dealroom-theme'/);
});

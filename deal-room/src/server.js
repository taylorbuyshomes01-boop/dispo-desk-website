'use strict';
const express = require('express');
const { loadConfig } = require('./config');
const { createDb } = require('./db');
const { migrate } = require('./db/migrate');
const { createMailer } = require('./mailer');
const { createSlack } = require('./slack');
const { createDomain } = require('./domain');
const { createAuth } = require('./auth');
const { createStatic } = require('./static');
const { createRateLimiter } = require('./util');
const { uiRouter } = require('./routes/ui');
const { ghlRouter } = require('./routes/ghl');
const { botRouter } = require('./routes/bot');
const { slackRouter } = require('./routes/slack');

async function createApp(overrides = {}) {
  const config = { ...loadConfig(), ...overrides };
  if (config.isProd && !config.sessionSecret) throw new Error('SESSION_SECRET must be set in production');
  const db = await createDb(config);
  await migrate(db);
  const mailer = createMailer(config);
  const slack = createSlack(config);
  const domain = createDomain({ db, config, mailer, slack });
  const auth = createAuth({ db, config, mailer });
  const limiter = createRateLimiter();
  const ctx = { db, config, mailer, slack, domain, auth, limiter };

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  const rateLimit = (name, limit) => (req, res, next) =>
    (limiter(`${name}:${req.ip}`, limit, 60000) ? next() : res.status(429).json({ error: 'Too many requests' }));
  const capture = (req, res, buf) => { req.rawBody = buf; }; // raw body is required to verify Slack signatures
  const json = express.json({ limit: '256kb', verify: capture });
  const form = express.urlencoded({ extended: false, limit: '64kb', verify: capture });

  app.use('/api', rateLimit('api', 300), json);
  app.use('/api', (err, req, res, next) => (err && err.type ? res.status(400).json({ error: 'Invalid JSON body' }) : next(err)));
  app.use('/api/webhooks/ghl', rateLimit('ghl', 120), ghlRouter(ctx));
  app.use('/api/webhooks/slack', rateLimit('slack', 300), slackRouter(ctx));
  app.use('/api/bot', botRouter(ctx));
  app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

  app.use('/deal-room', json, form, uiRouter(ctx));

  const site = createStatic(config);
  app.use(site.middleware);

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    console.error('[deal-room] unhandled error:', err && err.stack ? err.stack.split('\n').slice(0, 3).join(' | ') : err);
    if (res.headersSent) return res.end();
    res.status(500);
    return /json/.test(req.get('accept') || '') || req.path.startsWith('/api') ? res.json({ error: 'Server error' }) : res.type('text').send('Something went wrong.');
  });

  return { app, ctx, close: () => db.close() };
}

module.exports = { createApp };

if (require.main === module) {
  (async () => {
    const { app, ctx } = await createApp();
    app.listen(ctx.config.port, () => console.log(`Dispo Desk server listening on :${ctx.config.port} (site root: ${ctx.config.siteRoot})`));
    ctx.domain.startSlackJobs();
  })().catch((e) => { console.error(e); process.exit(1); });
}

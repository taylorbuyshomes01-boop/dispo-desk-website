'use strict';
const express = require('express');
const U = require('../util');

function slackRouter(ctx) {
  const { domain, config, slack, db } = ctx;
  const r = express.Router();

  r.post('/events', async (req, res) => {
    const ok = slack.verifySignature(req.rawBody, req.get('x-slack-request-timestamp'), req.get('x-slack-signature'));
    if (!ok) { await domain.audit('slack', { note: 'bad signature' }, 'unauthorized'); return res.status(401).json({ error: 'Invalid signature' }); }
    const body = req.body || {};
    if (body.type === 'url_verification') return res.json({ challenge: body.challenge });
    if (body.type !== 'event_callback' || !body.event) return res.json({ ok: true });
    const ev = body.event;

    // Slack retries; de-duplicate by event_id before doing anything.
    if (body.event_id) {
      const ins = await db.run('INSERT INTO slack_events (event_id, created_at) VALUES (?, ?) ON CONFLICT (event_id) DO NOTHING', [body.event_id, U.nowIso()]);
      if (!ins.changes) return res.json({ ok: true, duplicate: true });
    }
    // Ignore bots, edits, deletes and any other subtype (prevents loops and accidental leaks).
    if (ev.type !== 'message' || ev.subtype || ev.bot_id || !ev.text || !ev.channel) return res.json({ ok: true, ignored: true });

    const deal = (await db.query('SELECT * FROM deals WHERE slack_channel_id = ?', [ev.channel]))[0];
    if (!deal) return res.json({ ok: true, ignored: true });

    const text = String(ev.text);
    const isJv = /^!jv\s/i.test(text);
    try {
      const msg = await domain.addMessage(deal, {
        sender_role: 'dispo', sender_name: 'Dispo Desk Team', slack_ts: ev.ts,
        body: isJv ? text.replace(/^!jv\s+/i, '') : text,
        visibility: isJv ? 'public_to_jv' : 'internal_only', // team chatter stays internal unless explicitly prefixed
      });
      await domain.audit('slack', { deal: deal.slug, event_id: body.event_id, visibility: msg.visibility }, 'ok');
      if (isJv) domain.notifyJv(deal, 'New message from the Dispo Desk team');
    } catch (e) {
      if (!(e instanceof domain.HttpError)) console.error('[deal-room] slack event failed:', e.message);
    }
    return res.json({ ok: true });
  });
  return r;
}
module.exports = { slackRouter };

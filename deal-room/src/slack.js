'use strict';
const crypto = require('crypto');
const { safeEqual } = require('./util');

function createSlack(config) {
  async function api(method, body) {
    const r = await fetch('https://slack.com/api/' + method, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + config.slackBotToken, 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(body),
    });
    return r.json();
  }
  const enabled = () => !!config.slackBotToken;

  async function ensureChannel(db, deal) {
    if (deal.slack_channel_id || !enabled() || !config.slackAutoCreate) return deal.slack_channel_id || null;
    const name = ('deal-' + deal.slug).toLowerCase().replace(/[^a-z0-9-_]/g, '-').slice(0, 79);
    let res = await api('conversations.create', { name, is_private: true });
    if (!res.ok && res.error === 'name_taken') {
      res = { ok: false };
    }
    if (res.ok) {
      await db.run('UPDATE deals SET slack_channel_id = ? WHERE id = ?', [res.channel.id, deal.id]);
      return res.channel.id;
    }
    console.warn('[deal-room] slack channel create failed:', res.error);
    return null;
  }

  /** Mirror a JV partner's post into the deal's Slack channel. Never throws. */
  async function mirrorJvMessage(db, deal, partner, message) {
    try {
      if (!enabled()) return false;
      const channel = deal.slack_channel_id || await ensureChannel(db, deal);
      if (!channel) return false;
      const lines = [`*${partner.name || partner.email}* (JV partner) on *${deal.property_address}*:`, message.body];
      if (message.attachment_url) lines.push(message.attachment_url);
      lines.push(`<${config.baseUrl}/deal-room/${deal.slug}|Open Deal Room>`);
      const res = await api('chat.postMessage', { channel, text: lines.join('\n') });
      return !!res.ok;
    } catch (e) { console.error('[deal-room] slack mirror failed:', e.message); return false; }
  }

  /** Verify X-Slack-Signature against the RAW body; rejects anything older than 5 minutes. */
  function verifySignature(rawBody, timestamp, signature) {
    if (!config.slackSigningSecret || !timestamp || !signature || !rawBody) return false;
    const ts = Number(timestamp);
    if (!Number.isFinite(ts) || Math.abs(Date.now() / 1000 - ts) > 300) return false;
    const base = `v0:${timestamp}:${rawBody.toString('utf8')}`;
    const expected = 'v0=' + crypto.createHmac('sha256', config.slackSigningSecret).update(base).digest('hex');
    return safeEqual(expected, String(signature));
  }
  return { enabled, mirrorJvMessage, ensureChannel, verifySignature };
}
module.exports = { createSlack };

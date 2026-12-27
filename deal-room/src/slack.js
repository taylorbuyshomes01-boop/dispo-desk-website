'use strict';
const crypto = require('crypto');
const { safeEqual } = require('./util');

function createSlack(config, opts = {}) {
  async function realApi(method, body) {
    const r = await fetch('https://slack.com/api/' + method, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + config.slackBotToken, 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(body),
    });
    return r.json();
  }
  const api = opts.api || realApi; // opts.api lets tests stub Slack
  const enabled = () => !!config.slackBotToken;

  /** @Name tags that become real Slack pings. Only the Slack payload is changed, never the stored message. */
  const MENTION_IDS = { joey: 'U08SHBCRW15', esther: 'U0BKC3YF1TL', moe: 'U0AV63PBAHK', taylor: 'U0B7KT6QZPB', kevin: 'U0B8KKGGT7D', dakota: 'U0CV7SCJ908', dispo: 'U0B1J6M824T' };
  function convertMentions(text) {
    return String(text || '').replace(/(^|[\s(])@(joey|esther|moe|taylor|kevin|dakota|dispo)\b/gi, (m, pre, name) => `${pre}<@${MENTION_IDS[name.toLowerCase()]}>`);
  }

  /** Slack user IDs for a deal's channel: always-invite roster + the assigned DSM (if mapped). Deduplicated. */
  function inviteIds(deal) {
    const ids = [...(config.slackAlwaysInviteIds || [])];
    const rep = String(deal.assigned_dispo_rep_email || '').toLowerCase();
    if (rep && config.slackRepUserMap && config.slackRepUserMap[rep]) ids.push(config.slackRepUserMap[rep]);
    return [...new Set(ids.filter(Boolean))];
  }

  /** Invite the team; falls back to one-by-one on batch failure. Logs warnings, never throws. */
  async function inviteTeam(channelId, deal) {
    const ids = inviteIds(deal);
    if (!channelId || !ids.length) return;
    const benign = ['already_in_channel', 'cant_invite_self'];
    try {
      const res = await api('conversations.invite', { channel: channelId, users: ids.join(',') });
      if (res.ok) return;
      if (!benign.includes(res.error) && !/user_not_found|users_list_not_supplied|cant_invite/.test(res.error || '')) {
        console.warn('[deal-room] slack batch invite failed, retrying one by one:', res.error);
      }
      for (const id of ids) {
        try {
          const r = await api('conversations.invite', { channel: channelId, users: id });
          if (!r.ok && !benign.includes(r.error)) console.warn('[deal-room] slack invite failed for', id + ':', r.error);
        } catch (e) { console.warn('[deal-room] slack invite error for', id + ':', e.message); }
      }
    } catch (e) { console.warn('[deal-room] slack invite error:', e.message); }
  }

  /** Find an existing private channel by name (paginated). */
  async function findChannelByName(name) {
    let cursor = '';
    for (let page = 0; page < 20; page++) {
      const res = await api('conversations.list', { types: 'private_channel', limit: 200, exclude_archived: true, ...(cursor ? { cursor } : {}) });
      if (!res.ok) { console.warn('[deal-room] slack channel lookup failed:', res.error); return null; }
      const hit = (res.channels || []).find((c) => c.name === name);
      if (hit) return hit.id;
      cursor = res.response_metadata && res.response_metadata.next_cursor;
      if (!cursor) return null;
    }
    return null;
  }

  /** Best-effort: make sure the team is in an already-created channel. Never throws. */
  async function ensureChannelMembers(channelId, deal) {
    try { await inviteTeam(channelId, deal); } catch (e) { console.warn('[deal-room] ensureChannelMembers failed:', e.message); }
  }

  async function ensureChannel(db, deal) {
    if (deal.slack_channel_id || !enabled() || !config.slackAutoCreate) return deal.slack_channel_id || null;
    const name = ('deal-' + deal.slug).toLowerCase().replace(/[^a-z0-9-_]/g, '-').slice(0, 79);
    let channelId = null;
    const res = await api('conversations.create', { name, is_private: true });
    if (res.ok) channelId = res.channel.id;
    else if (res.error === 'name_taken') channelId = await findChannelByName(name);
    if (channelId) {
      await db.run('UPDATE deals SET slack_channel_id = ? WHERE id = ?', [channelId, deal.id]);
      deal.slack_channel_id = channelId;
      await inviteTeam(channelId, deal);
      return channelId;
    }
    console.warn('[deal-room] slack channel create failed:', res.error);
    return null;
  }

  /** Post a farewell note then archive the channel. Never throws. Returns { archived, error }. archived is true for ok / already_archived. */
  async function archiveChannel(channelId, text) {
    try {
      if (!enabled()) return { archived: false, error: 'disabled' };
      try { await api('chat.postMessage', { channel: channelId, text }); } catch (e) { console.warn('[deal-room] slack archive notice failed:', e.message); }
      const res = await api('conversations.archive', { channel: channelId });
      if (res.ok || res.error === 'already_archived') return { archived: true, error: res.ok ? null : res.error };
      if (res.error === 'missing_scope') console.warn('[deal-room] slack archive needs the groups:write scope (missing_scope)');
      else console.warn('[deal-room] slack archive failed:', res.error);
      return { archived: false, error: res.error };
    } catch (e) { console.warn('[deal-room] slack archive error:', e.message); return { archived: false, error: e.message }; }
  }

  /** Mirror a JV partner's post into the deal's Slack channel. Never throws. */
  async function mirrorJvMessage(db, deal, partner, message) {
    try {
      if (!enabled()) return false;
      const existing = deal.slack_channel_id;
      const channel = existing || await ensureChannel(db, deal);
      if (!channel) return false;
      if (existing) await ensureChannelMembers(channel, deal);
      const lines = [`*${partner.name || partner.email}* (JV partner) on *${deal.property_address}*:`, convertMentions(message.body)];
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
  return { enabled, mirrorJvMessage, ensureChannel, ensureChannelMembers, archiveChannel, convertMentions, inviteIds, verifySignature };
}
module.exports = { createSlack };

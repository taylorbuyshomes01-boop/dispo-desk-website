'use strict';
const crypto = require('crypto');
const U = require('./util');

const COOKIE = 'dr_session';

function createAuth({ db, config, mailer }) {
  const sign = (v) => crypto.createHmac('sha256', config.sessionSecret).update(v).digest('base64url');

  /** Admin (full access) or dispo rep (assigned deals only). Both are internal "team" users. */
  function teamUser(email) {
    const e = U.normEmail(email);
    const local = e.split('@')[0];
    const nice = local.charAt(0).toUpperCase() + local.slice(1);
    if (config.adminEmails.includes(e)) return { kind: 'team', tier: 'admin', email: e, name: nice, role: config.teamRoles[e] || 'dispo' };
    if (Object.prototype.hasOwnProperty.call(config.repEmails, e)) {
      return { kind: 'team', tier: 'rep', email: e, name: config.repEmails[e], repName: config.repEmails[e], role: 'dispo' };
    }
    return null;
  }
  async function jvUser(email) {
    const e = U.normEmail(email);
    const p = (await db.query(
      'SELECT p.* FROM jv_partners p WHERE p.email = ? AND EXISTS (SELECT 1 FROM deals d WHERE d.jv_partner_id = p.id)', [e]))[0];
    return p ? { kind: 'jv', tier: 'jv', email: e, name: p.name || e, role: 'jv_partner', partnerId: p.id } : null;
  }
  const resolveUser = async (email) => teamUser(email) || jvUser(email);

  /** Create + email a magic link. Always resolves quietly; callers show the same message either way. */
  async function requestLink(email, { welcome = false } = {}) {
    const user = await resolveUser(email);
    if (!user) return false;
    const token = crypto.randomBytes(32).toString('base64url');
    const expires = new Date(Date.now() + config.magicLinkMinutes * 60000).toISOString();
    await db.run('INSERT INTO magic_links (token_hash, email, expires_at) VALUES (?,?,?)', [U.sha256(token), user.email, expires]);
    const link = `${config.baseUrl}/deal-room/auth/verify?token=${encodeURIComponent(token)}`;
    const text = welcome
      ? `Your Dispo Desk Deal Room is ready. Use this secure link to open it (valid ${config.magicLinkMinutes} minutes, one use):\n\n${link}\n`
      : `Use this secure link to sign in to your Dispo Desk Deal Room (valid ${config.magicLinkMinutes} minutes, one use):\n\n${link}\n\nIf you did not request this, you can ignore this email.`;
    await mailer.send({ to: user.email, subject: welcome ? 'Your Dispo Desk Deal Room is ready' : 'Your Dispo Desk Deal Room sign-in link', text });
    return true;
  }

  /** Atomically consume a token (single use, unexpired). Returns the user or null. */
  async function consumeToken(token) {
    if (!token || typeof token !== 'string' || token.length > 200) return null;
    const hash = U.sha256(token);
    const now = U.nowIso();
    const r = await db.run('UPDATE magic_links SET used_at = ? WHERE token_hash = ? AND used_at IS NULL AND expires_at > ?', [now, hash, now]);
    if (!r.changes) return null;
    const row = (await db.query('SELECT email FROM magic_links WHERE token_hash = ?', [hash]))[0];
    return row ? resolveUser(row.email) : null;
  }
  async function peekToken(token) {
    if (!token || typeof token !== 'string' || token.length > 200) return false;
    const row = (await db.query('SELECT 1 AS ok FROM magic_links WHERE token_hash = ? AND used_at IS NULL AND expires_at > ?', [U.sha256(token), U.nowIso()]))[0];
    return !!row;
  }

  async function createSession(user) {
    const sid = crypto.randomBytes(32).toString('base64url');
    const expires = new Date(Date.now() + config.sessionDays * 86400000);
    await db.run('INSERT INTO sessions (id_hash, email, kind, role, name, created_at, expires_at) VALUES (?,?,?,?,?,?,?)',
      [U.sha256(sid), user.email, user.kind, user.role, user.name, U.nowIso(), expires.toISOString()]);
    return { cookie: `${sid}.${sign(sid)}`, expires };
  }
  function cookieHeader(value, expires, secure) {
    return `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; ${secure ? 'Secure; ' : ''}Expires=${expires.toUTCString()}`;
  }
  async function userFromRequest(req) {
    const raw = U.parseCookies(req.headers.cookie)[COOKIE];
    if (!raw) return null;
    const i = raw.lastIndexOf('.');
    if (i < 1) return null;
    const sid = raw.slice(0, i);
    if (!U.safeEqual(sign(sid), raw.slice(i + 1))) return null;
    const s = (await db.query('SELECT * FROM sessions WHERE id_hash = ? AND expires_at > ?', [U.sha256(sid), U.nowIso()]))[0];
    if (!s) return null;
    // Re-resolve every request so removing a partner/team member takes effect immediately.
    const user = await resolveUser(s.email);
    if (!user || user.kind !== s.kind) return null;
    return user;
  }
  async function destroySession(req) {
    const raw = U.parseCookies(req.headers.cookie)[COOKIE];
    if (!raw) return;
    const i = raw.lastIndexOf('.');
    if (i > 0) await db.run('DELETE FROM sessions WHERE id_hash = ?', [U.sha256(raw.slice(0, i))]);
  }
  return { COOKIE, requestLink, consumeToken, peekToken, createSession, cookieHeader, userFromRequest, destroySession, resolveUser };
}
module.exports = { createAuth, COOKIE };

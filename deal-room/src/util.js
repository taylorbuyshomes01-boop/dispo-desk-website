'use strict';
const crypto = require('crypto');

const sha256 = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');
const uuid = () => crypto.randomUUID();
const nowIso = () => new Date().toISOString();

/** Constant-time string comparison (hashes both sides so lengths never leak). */
function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !a || !b) return false;
  const ha = crypto.createHash('sha256').update(a).digest();
  const hb = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

function escapeHtml(v) {
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function slugify(s) {
  return String(s || '').toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim()
    .replace(/[\s_]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 70) || 'deal';
}

function isHttpUrl(u) {
  if (typeof u !== 'string' || u.length > 2000) return false;
  try { const p = new URL(u); return p.protocol === 'http:' || p.protocol === 'https:'; } catch (e) { return false; }
}

const EMAIL_RE = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']{2,}$/;
const normEmail = (e) => String(e || '').trim().toLowerCase();
const isEmail = (e) => EMAIL_RE.test(e) && e.length <= 254;

/* ---- Eastern Time helpers (dates are YYYY-MM-DD strings) ---- */
function easternParts(d = new Date()) {
  const f = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' });
  const p = Object.fromEntries(f.formatToParts(d).map((x) => [x.type, x.value]));
  return { y: +p.year, m: +p.month, d: +p.day };
}
function todayEastern(d = new Date()) {
  const { y, m, d: dd } = easternParts(d);
  return `${y}-${String(m).padStart(2, '0')}-${String(dd).padStart(2, '0')}`;
}
function dayNumber(dateStr) { // days since epoch for a YYYY-MM-DD string
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr || '');
  if (!m) return null;
  return Math.floor(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000);
}
function daysBetween(fromStr, toStr) {
  const a = dayNumber(fromStr), b = dayNumber(toStr);
  return a == null || b == null ? null : b - a;
}
function addDays(dateStr, n) {
  const dn = dayNumber(dateStr);
  return new Date((dn + n) * 86400000).toISOString().slice(0, 10);
}
function fmtEastern(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d)) return '';
  return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(d) + ' ET';
}
function fmtDate(dateStr) {
  const n = dayNumber(dateStr);
  if (n == null) return '';
  return new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(n * 86400000));
}

function fmtShort(dateStr) {
  const n = dayNumber(dateStr);
  if (n == null) return '';
  return new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric' }).format(new Date(n * 86400000));
}

function parseCookies(header) {
  const out = {};
  String(header || '').split(';').forEach((p) => {
    const i = p.indexOf('=');
    if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim());
  });
  return out;
}

/** Fixed-window in-memory rate limiter (single instance; fine for one Render web service). */
function createRateLimiter() {
  const hits = new Map();
  return function hit(key, limit, windowMs) {
    const now = Date.now();
    const rec = hits.get(key);
    if (!rec || now > rec.reset) { hits.set(key, { n: 1, reset: now + windowMs }); return true; }
    rec.n += 1;
    if (hits.size > 5000) for (const [k, v] of hits) if (now > v.reset) hits.delete(k);
    return rec.n <= limit;
  };
}

module.exports = {
  sha256, uuid, nowIso, safeEqual, escapeHtml, slugify, isHttpUrl, isEmail, normEmail,
  todayEastern, dayNumber, daysBetween, addDays, fmtEastern, fmtDate, fmtShort, parseCookies, createRateLimiter,
};

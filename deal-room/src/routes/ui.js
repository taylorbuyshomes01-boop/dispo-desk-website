'use strict';
const express = require('express');
const path = require('path');
const U = require('../util');
const V = require('../views');

const RESERVED = new Set(['auth', 'assets', 'logout', 'healthz', 'master']);
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

function uiRouter(ctx) {
  const { domain, config, auth, slack, limiter } = ctx;
  const r = express.Router();

  const secureCookie = (req) => config.isProd || req.secure;

  /* ---- security headers: every Deal Room response ---- */
  r.use((req, res, next) => {
    res.setHeader('Content-Security-Policy',
      "default-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; script-src 'self' " + V.THEME_SCRIPT_HASH + "; connect-src 'self'; frame-src https://drive.google.com; frame-ancestors 'none'; form-action 'self'; base-uri 'self'; object-src 'none'");
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
    if (!req.path.startsWith('/assets')) res.setHeader('Cache-Control', 'no-store');
    next();
  });

  r.use('/assets', express.static(path.join(__dirname, '..', '..', 'public'), { fallthrough: true, index: false, maxAge: '1h', dotfiles: 'deny' }));
  // Anything under /assets that static did not serve (missing file, dotfile, traversal attempt) is a plain 404, never a 500.
  r.use('/assets', (req, res) => res.status(404).type('text/plain').send('Not found'));
  r.get('/healthz', (req, res) => res.json({ ok: true }));

  /* ---- CSRF: SameSite=Lax cookie + Origin/Referer check on every state-changing request ---- */
  r.use((req, res, next) => {
    if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') return next();
    const src = req.get('origin') || req.get('referer');
    let ok = false;
    if (src) {
      try {
        const u = new URL(src);
        ok = u.origin === new URL(config.baseUrl).origin || u.host === req.get('host');
      } catch (e) { ok = false; }
    }
    if (!ok) return res.status(403).type('text').send('Forbidden (cross-site request blocked)');
    next();
  });

  r.use(wrap(async (req, res, next) => { req.user = await auth.userFromRequest(req); next(); }));
  const requireUser = (req, res, next) => (req.user ? next() : res.redirect(303, '/deal-room'));
  const ip = (req) => req.ip || 'unknown';

  /* ---- auth ---- */
  r.post('/auth/request', wrap(async (req, res) => {
    const email = U.normEmail(req.body && req.body.email);
    const neutral = 'If that email is on a deal, we sent you a sign-in link. It expires in 15 minutes.';
    if (!limiter(`login-ip:${ip(req)}`, config.loginIpLimit, 3600000)) return res.status(429).send(V.loginPage({ error: 'Too many attempts. Please try again later.' }));
    if (U.isEmail(email) && limiter(`login-email:${email}`, config.loginEmailLimit, 3600000)) {
      try { await auth.requestLink(email); } catch (e) { console.error('[deal-room] magic link failed:', e.message); }
    }
    res.send(V.loginPage({ message: neutral }));
  }));

  r.get('/auth/verify', wrap(async (req, res) => {
    const token = String(req.query.token || '');
    if (!(await auth.peekToken(token))) return res.status(400).send(V.loginPage({ error: 'That link is invalid or has expired. Request a new one below.' }));
    res.send(V.verifyConfirmPage(token)); // confirm step: email scanners that prefetch the link cannot burn the token
  }));

  r.post('/auth/verify', wrap(async (req, res) => {
    if (!limiter(`verify-ip:${ip(req)}`, 30, 3600000)) return res.status(429).send(V.loginPage({ error: 'Too many attempts. Please try again later.' }));
    const user = await auth.consumeToken(String((req.body && req.body.token) || ''));
    if (!user) return res.status(400).send(V.loginPage({ error: 'That link is invalid, expired or already used. Request a new one below.' }));
    const s = await auth.createSession(user);
    res.setHeader('Set-Cookie', auth.cookieHeader(s.cookie, s.expires, secureCookie(req)));
    res.redirect(303, '/deal-room');
  }));

  r.post('/logout', wrap(async (req, res) => {
    await auth.destroySession(req);
    res.setHeader('Set-Cookie', auth.cookieHeader('', new Date(0), secureCookie(req)));
    res.redirect(303, '/deal-room');
  }));

  /* ---- home: login | partner list | team dashboard ---- */
  r.get('/', wrap(async (req, res) => {
    const user = req.user;
    if (!user) return res.send(V.loginPage());
    const today = U.todayEastern();
    const coeFn = (d) => domain.coeInfo(d, today);
    if (user.kind === 'team') {
      // Deal Board: one scoped query (admin = all deals, rep = assigned only), filters applied in memory.
      const filters = {
        q: String(req.query.q || '').slice(0, 100), stage: String(req.query.stage || ''),
        exit_type: domain.EXIT_TYPES.includes(req.query.exit_type) ? req.query.exit_type : '',
        status: ['working', 'escrow'].includes(req.query.status) ? req.query.status : '',
        title: req.query.title === 'not_open' ? 'not_open' : '', alert: req.query.alert === 'coe' ? 'coe' : '',
        rep: user.tier === 'admin' ? String(req.query.rep || '').slice(0, 80) : '',
      };
      const everything = await domain.listDealsForUser(user, {});
      const { active, archived } = domain.splitArchived(everything);
      const view = req.query.view === 'archived' ? 'archived' : 'active';
      const all = view === 'archived' ? archived : active;
      const rows = domain.sortMaster(domain.filterMaster(all, filters, today), today);
      const unread = await domain.unreadCounts(user, rows.map((d) => d.id));
      return res.send(V.teamDashboard({
        user, rows, all, view, archivedCount: archived.length, summary: domain.masterSummary(active, today), stages: await domain.distinctStages(user),
        reps: user.tier === 'admin' ? await domain.distinctReps() : [], filters, unread, coeFn,
      }));
    }
    const everything = await domain.listDealsForUser(user, {});
    const { active, archived } = domain.splitArchived(everything);
    if (everything.length === 1) return res.redirect(302, '/deal-room/' + everything[0].slug);
    const view = req.query.view === 'archived' ? 'archived' : 'active';
    const rows = view === 'archived' ? archived : active;
    const unread = await domain.unreadCounts(user, rows.map((d) => d.id));
    res.send(V.partnerList({ user, rows, unread, coeFn, view, archivedCount: archived.length, activeCount: active.length }));
  }));

  /* ---- live counters for the Deal Board strip (team only; scoped to the user's visible deals) ---- */
  r.get('/master/summary.json', requireUser, wrap(async (req, res) => {
    if (req.user.kind !== 'team') return res.status(404).json({ error: 'Not found' });
    const all = domain.splitArchived(await domain.listDealsForUser(req.user, {})).active;
    res.json(domain.masterSummary(all, U.todayEastern()));
  }));

  /* ---- a single deal ---- */
  async function loadDeal(req, res) {
    const ref = String(req.params.ref || '').slice(0, 120);
    if (RESERVED.has(ref)) { res.status(404).send(V.notFoundPage(req.user)); return null; }
    const deal = await domain.getDealForUser(req.user, ref);
    if (!deal) { res.status(404).send(V.notFoundPage(req.user)); return null; } // 404 (not 403): never confirm another partner's deal exists
    return deal;
  }

  r.get('/:ref', requireUser, wrap(async (req, res) => {
    const deal = await loadDeal(req, res); if (!deal) return;
    const role = req.user.kind === 'team' ? 'team' : 'jv';
    const snap = await domain.snapshot(deal, role);
    await domain.markRead(deal, req.user.email);
    res.send(V.dealPage({
      user: req.user, deal: snap.deal, partner: snap.jv_partner, coe: snap.coe, status: snap.status, stats: snap.outreach,
      reports: snap.daily_reports, milestones: snap.milestones, messages: snap.messages, config, todayStr: U.todayEastern(),
    }));
  }));

  const teamSender = (user) => ({ sender_role: user.tier === 'admin' && ['joey', 'tc', 'dispo'].includes(user.role) ? user.role : 'dispo', sender_name: user.name });

  r.post('/:ref/messages', requireUser, wrap(async (req, res) => {
    const deal = await loadDeal(req, res); if (!deal) return;
    const wantsJson = /json/.test(req.get('accept') || '');
    const fail = (status, msg) => (wantsJson ? res.status(status).json({ error: msg }) : res.status(status).type('text').send(msg));
    if (!limiter(`chat:${req.user.email}`, 20, 60000)) return fail(429, 'You are sending messages too quickly. Please wait a moment.');
    const b = req.body || {};
    const team = req.user.kind === 'team';
    const sender = team ? teamSender(req.user) : { sender_role: 'jv_partner', sender_name: req.user.name };
    const visibility = team && (b.internal === '1' || b.internal === true || b.internal === 'on') ? 'internal_only' : 'public_to_jv';
    let msg;
    try {
      msg = await domain.addMessage(deal, { ...sender, body: b.body, attachment_url: b.attachment_url || null, visibility });
    } catch (e) {
      if (e instanceof domain.HttpError) return fail(e.status, e.message);
      throw e;
    }
    if (!team) {
      domain.notifyTeam(deal, 'New message from JV partner');
      const partner = (await ctx.db.query('SELECT * FROM jv_partners WHERE id = ?', [deal.jv_partner_id]))[0];
      slack.mirrorJvMessage(ctx.db, deal, partner, msg);
    } else if (visibility === 'public_to_jv') {
      domain.notifyJv(deal, 'New message from the Dispo Desk team');
    }
    await domain.markRead(deal, req.user.email);
    if (wantsJson) return res.status(201).json({ id: msg.id, html: V.messageHtml(msg, { team }), created_at: msg.created_at });
    res.redirect(303, `/deal-room/${deal.slug}#chat`);
  }));

  r.get('/:ref/messages.json', requireUser, wrap(async (req, res) => {
    const deal = await loadDeal(req, res); if (!deal) return;
    const team = req.user.kind === 'team';
    let after = String(req.query.after || '');
    if (after && Number.isNaN(Date.parse(after))) after = '';
    const msgs = await domain.listMessages(deal, team ? 'team' : 'jv', after || null);
    await domain.markRead(deal, req.user.email);
    res.json({ messages: msgs.map((m) => ({ id: m.id, created_at: m.created_at, html: V.messageHtml(m, { team }) })) });
  }));

  r.get('/:ref/stream', requireUser, wrap(async (req, res) => {
    const deal = await loadDeal(req, res); if (!deal) return;
    const team = req.user.kind === 'team';
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store, no-transform', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
    res.write('retry: 5000\n\n');
    const onEvent = (ev) => {
      if (!team && ev.type === 'message' && ev.visibility === 'internal_only') return; // never even signal internal posts to JV partners
      res.write('event: update\ndata: {}\n\n');
    };
    const key = 'deal:' + deal.id;
    domain.bus.on(key, onEvent);
    const ka = setInterval(() => res.write(': keepalive\n\n'), 25000);
    req.on('close', () => { clearInterval(ka); domain.bus.off(key, onEvent); });
  }));

  async function publishHandler(published, req, res) {
    if (!req.user || req.user.tier !== 'admin') return res.status(404).send(V.notFoundPage(req.user)); // admins only
    const deal = await loadDeal(req, res); if (!deal) return;
    const { becamePublished } = await domain.setReportPublished(deal, String(req.params.rid), published, req.user.email);
    if (becamePublished) domain.notifyJv(deal, 'A new end-of-day report was published');
    res.redirect(303, `/deal-room/${deal.slug}#outreach`);
  }
  r.post('/:ref/reports/:rid/publish', wrap((req, res) => publishHandler(true, req, res)));
  r.post('/:ref/reports/:rid/unpublish', wrap((req, res) => publishHandler(false, req, res)));

  // Admins update TC & Escrow milestones (status + notes) straight from the Deal Room.
  r.post('/:ref/milestones/:key', requireUser, wrap(async (req, res) => {
    if (req.user.tier !== 'admin') return res.status(404).send(V.notFoundPage(req.user));
    const deal = await loadDeal(req, res); if (!deal) return;
    const b = req.body || {};
    try {
      await domain.setMilestone(deal, String(req.params.key), { status: String(b.status || ''), notes: String(b.notes || '') }, req.user.email);
    } catch (e) {
      if (e instanceof domain.HttpError) return res.status(e.status).type('text').send(e.message);
      throw e;
    }
    res.redirect(303, `/deal-room/${deal.slug}#tc`);
  }));

  return r;
}
module.exports = { uiRouter, RESERVED };

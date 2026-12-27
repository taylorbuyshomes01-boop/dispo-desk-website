'use strict';
const express = require('express');
const U = require('../util');

function botRouter(ctx) {
  const { domain, config } = ctx;
  const r = express.Router();

  r.use(async (req, res, next) => {
    const a = req.get('authorization') || '';
    const key = /^Bearer\s+/i.test(a) ? a.replace(/^Bearer\s+/i, '') : '';
    if (!config.apiKey) { return res.status(503).json({ error: 'DEAL_ROOM_API_KEY is not configured' }); }
    if (!U.safeEqual(key, config.apiKey)) {
      await domain.audit('bot', { path: req.path, note: 'bad key' }, 'unauthorized');
      return res.status(401).json({ error: 'Unauthorized' });
    }
    next();
  });

  r.get('/deals', async (req, res) => {
    const rows = await domain.listDealsForUser({ kind: 'team', tier: 'admin' }, {
      stage: req.query.stage, exit_type: req.query.exit_type, jv_partner_email: req.query.jv_partner_email, updated_since: req.query.updated_since,
    });
    res.json({ deals: rows.map((d) => ({ ...d, is_foreclosure: !!d.is_foreclosure })) });
  });

  async function loadDeal(req, res) {
    const deal = await domain.findDealByRef(String(req.params.id));
    if (!deal) { res.status(404).json({ error: 'Deal not found' }); return null; }
    return deal;
  }

  r.get('/deals/:id', async (req, res) => {
    const deal = await loadDeal(req, res); if (!deal) return;
    res.json(await domain.snapshot(deal, 'team'));
  });

  r.post('/deals/:id/update', async (req, res) => {
    const deal = await loadDeal(req, res); if (!deal) return;
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    try {
      await domain.applyBotUpdate(deal, body);
      await domain.audit('bot', { path: req.path, deal: deal.slug, body }, 'ok');
      const fresh = await domain.findDealByRef(deal.id);
      res.json(await domain.snapshot(fresh, 'team'));
    } catch (e) {
      await domain.audit('bot', { path: req.path, deal: deal.slug, error: e.message }, 'error');
      if (e instanceof domain.HttpError) return res.status(e.status).json({ error: e.message, code: e.code });
      console.error('[deal-room] bot update failed:', e);
      res.status(500).json({ error: 'Update failed' });
    }
  });

  r.post('/slack/backfill-channels', async (req, res) => {
    try { const result = await domain.backfillSlackChannels(); await domain.audit('bot', { path: req.path, result }, 'ok'); res.json({ ok: true, ...result }); }
    catch (e) { console.error('[deal-room] slack backfill failed:', e.message); res.status(500).json({ error: 'Backfill failed' }); }
  });
  r.post('/slack/archive-sweep', async (req, res) => {
    try { const result = await domain.archiveSlackSweep(); await domain.audit('bot', { path: req.path, result }, 'ok'); res.json({ ok: true, ...result }); }
    catch (e) { console.error('[deal-room] slack archive sweep failed:', e.message); res.status(500).json({ error: 'Archive sweep failed' }); }
  });

  r.post('/deals/:id/daily-report', async (req, res) => {
    const deal = await loadDeal(req, res); if (!deal) return;
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    try {
      const { report, becamePublished } = await domain.saveDailyReport(deal, body);
      await domain.audit('bot', { path: req.path, deal: deal.slug, body }, 'ok');
      if (becamePublished) domain.notifyJv(deal, 'A new end-of-day report was published');
      res.status(200).json({
        report: { ...report, published_to_jv: !!report.published_to_jv, ping_ping_calls_total: report.ping_ping_calls_wavv + report.ping_ping_calls_crm },
        outreach: await domain.getStats(deal.id),
      });
    } catch (e) {
      await domain.audit('bot', { path: req.path, deal: deal.slug, error: e.message }, 'error');
      if (e instanceof domain.HttpError) return res.status(e.status).json({ error: e.message, code: e.code });
      console.error('[deal-room] daily report failed:', e);
      res.status(500).json({ error: 'Report failed' });
    }
  });
  return r;
}
module.exports = { botRouter };

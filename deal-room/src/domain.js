'use strict';
const { EventEmitter } = require('events');
const U = require('./util');

const COUNTERS = [
  'texts_sent', 'investorlift_blasts', 'investorlift_views', 'investorlift_inquiries', 'investorlift_offers',
  'ping_ping_calls_wavv', 'ping_ping_calls_crm', 'assigned_dispo_rep_calls', 'showings_scheduled', 'offers_received',
];
const REPORT_COUNTERS = [
  'texts_sent', 'investorlift_blasts', 'investorlift_views', 'investorlift_inquiries', 'investorlift_offers',
  'ping_ping_calls_wavv', 'ping_ping_calls_crm', 'assigned_dispo_rep_calls',
];
const MILESTONES = [
  ['jv_agreement', 'Signed JV Agreement & Paperwork'],
  ['seller_intro', '24–48h Seller Intro Call Complete'],
  ['title_opened', 'Title Opened (Day 4 of Marketing / Immediate on Foreclosure)'],
  ['seller_info_sheet', 'Seller Info Sheet Returned'],
  ['alta_payoffs', 'ALTA, Mortgage Payoffs, HOA & Liens Ordered (First 10 Days)'],
  ['prep_photos_mls', 'Prep, Photos & MLS / Buyer Marketing Live'],
  ['buyer_contract', 'Retail / Cash Buyer Under Contract'],
  ['clear_to_close', 'Final Settlement Statement & Clear to Close (Dual COE: JV/Buyer 3–5 Days Before Seller)'],
];
const EXIT_TYPES = ['cash', 'novation', 'creative', 'wholetail'];
const ESCROW_STAGE_RE = /under\s*contract|escrow|clear\s*to\s*close/i;
const BOOL_FIELDS = new Set(['is_foreclosure', 'in_escrow']);
const MILESTONE_STATUSES = ['pending', 'in_progress', 'complete', 'blocked'];
const SENDER_ROLES = ['jv_partner', 'joey', 'dispo', 'tc', 'bot_update'];
const MAX_BODY = 4000;

class HttpError extends Error {
  constructor(status, message, code) { super(message); this.status = status; this.code = code; }
}

function createDomain({ db, config, mailer, slack }) {
  const bus = new EventEmitter();
  bus.setMaxListeners(500);

  /* ---------------- partners & deals ---------------- */
  async function upsertPartner(d, { email, name, phone, ghl_contact_id }) {
    email = U.normEmail(email);
    const existing = (await d.query('SELECT * FROM jv_partners WHERE email = ?', [email]))[0];
    if (existing) {
      await d.run('UPDATE jv_partners SET name = COALESCE(?, name), phone = COALESCE(?, phone), ghl_contact_id = COALESCE(?, ghl_contact_id) WHERE id = ?',
        [name || null, phone || null, ghl_contact_id || null, existing.id]);
      return (await d.query('SELECT * FROM jv_partners WHERE id = ?', [existing.id]))[0];
    }
    const id = U.uuid();
    await d.run('INSERT INTO jv_partners (id, email, name, phone, ghl_contact_id, created_at) VALUES (?,?,?,?,?,?)',
      [id, email, name || null, phone || null, ghl_contact_id || null, U.nowIso()]);
    return (await d.query('SELECT * FROM jv_partners WHERE id = ?', [id]))[0];
  }

  async function uniqueSlug(d, base) {
    let slug = U.slugify(base);
    let n = 1;
    // eslint-disable-next-line no-await-in-loop
    while ((await d.query('SELECT 1 AS x FROM deals WHERE slug = ?', [slug])).length) {
      n += 1;
      slug = `${U.slugify(base).slice(0, 64)}-${n}`;
    }
    return slug;
  }

  async function seedDealChildren(d, dealId, updatedBy) {
    const now = U.nowIso();
    await d.run('INSERT INTO deal_outreach_stats (deal_id, updated_by, updated_at) VALUES (?,?,?) ON CONFLICT (deal_id) DO NOTHING', [dealId, updatedBy || 'system', now]);
    for (let i = 0; i < MILESTONES.length; i++) {
      const [key, label] = MILESTONES[i];
      // eslint-disable-next-line no-await-in-loop
      await d.run('INSERT INTO tc_milestones (id, deal_id, key, label, sort_order, status, updated_at) VALUES (?,?,?,?,?,?,?) ON CONFLICT (deal_id, key) DO NOTHING',
        [U.uuid(), dealId, key, label, i + 1, 'pending', now]);
    }
  }

  /* ---------------- closed / archived deals ---------------- */
  const ARCHIVE_AFTER_MS = 48 * 60 * 60 * 1000;
  const isClosedStage = (stage) => /closed\s*&?\s*funded|closed|funded|terminated|dead/i.test(String(stage || ''));
  /** Closed for a full 48 hours (counted from closed_at, falling back to updated_at for deals closed before tracking existed). */
  function isArchivedDeal(deal, nowMs = Date.now()) {
    if (!deal || !isClosedStage(deal.stage)) return false;
    const since = Date.parse(deal.closed_at || deal.updated_at);
    return Number.isFinite(since) && nowMs - since >= ARCHIVE_AFTER_MS;
  }
  const splitArchived = (rows, nowMs = Date.now()) => ({
    active: rows.filter((r) => !isArchivedDeal(r, nowMs)),
    archived: rows.filter((r) => isArchivedDeal(r, nowMs)),
  });
  /** closed_at to store when a deal's stage is set: keep the first close time, clear it on return to an active stage. */
  const closedAtFor = (stage, currentClosedAt, now) => (isClosedStage(stage) ? (currentClosedAt || now) : null);

  /** Closed & Funded only (Terminated / Dead never archive their Slack channel). */
  const isClosedFunded = (stage) => /^\s*closed\s*(&|and)?\s*funded\s*$/i.test(String(stage || ''));
  const SLACK_ARCHIVE_AFTER_MS = 10 * 24 * 3600 * 1000;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  /** Best-effort, never throws: active deals get their channel created (or the team re-invited so a newly assigned DSM is added). */
  async function syncSlackForDeal(deal) {
    try {
      if (!deal || !slack || !slack.enabled() || isClosedStage(deal.stage)) return;
      const fresh = (await db.query('SELECT * FROM deals WHERE id = ?', [deal.id]))[0] || deal;
      if (fresh.slack_channel_id) await slack.ensureChannelMembers(fresh.slack_channel_id, fresh);
      else await slack.ensureChannel(db, fresh);
    } catch (e) { console.warn('[deal-room] slack sync failed:', e.message); }
  }

  /** Create channels for every active deal that has none. Sequential with a delay for Slack rate limits. Idempotent. */
  async function backfillSlackChannels({ delayMs = 1200 } = {}) {
    const out = { checked: 0, created: 0, failed: 0 };
    if (!slack || !slack.enabled()) return { ...out, skipped: 'slack disabled' };
    const rows = (await db.query('SELECT * FROM deals WHERE slack_channel_id IS NULL ORDER BY created_at')).filter((d) => !isClosedStage(d.stage));
    for (let i = 0; i < rows.length; i++) {
      out.checked += 1;
      try {
        // eslint-disable-next-line no-await-in-loop
        const id = await slack.ensureChannel(db, rows[i]);
        if (id) out.created += 1; else out.failed += 1;
      } catch (e) { out.failed += 1; console.warn('[deal-room] slack backfill failed:', e.message); }
      // eslint-disable-next-line no-await-in-loop
      if (delayMs && i < rows.length - 1) await sleep(delayMs);
    }
    if (out.checked) console.log('[deal-room] slack backfill:', JSON.stringify(out));
    return out;
  }

  /** Archive channels of deals Closed & Funded 10+ days ago. Terminated / Dead are never archived. */
  async function archiveSlackSweep({ nowMs = Date.now(), delayMs = 1200 } = {}) {
    const out = { checked: 0, archived: 0, failed: 0 };
    if (!slack || !slack.enabled()) return { ...out, skipped: 'slack disabled' };
    const rows = (await db.query('SELECT * FROM deals WHERE slack_channel_id IS NOT NULL AND slack_archived_at IS NULL AND closed_at IS NOT NULL'))
      .filter((d) => isClosedFunded(d.stage) && nowMs - Date.parse(d.closed_at) >= SLACK_ARCHIVE_AFTER_MS);
    for (let i = 0; i < rows.length; i++) {
      out.checked += 1;
      // eslint-disable-next-line no-await-in-loop
      const r = await slack.archiveChannel(rows[i].slack_channel_id, 'This deal closed 10 days ago \u2014 archiving this channel to keep Slack clean. All message history stays searchable.');
      if (r.archived) {
        // eslint-disable-next-line no-await-in-loop
        await db.run('UPDATE deals SET slack_archived_at = ? WHERE id = ?', [new Date(nowMs).toISOString(), rows[i].id]);
        out.archived += 1;
      } else out.failed += 1;
      // eslint-disable-next-line no-await-in-loop
      if (delayMs && i < rows.length - 1) await sleep(delayMs);
    }
    if (out.checked) console.log('[deal-room] slack archive sweep:', JSON.stringify(out));
    return out;
  }

  /** Called once from the real server entry point (never in tests): backfill ~10s after boot, sweep ~15s after boot then every 6h. */
  function startSlackJobs({ backfillDelayMs = 10000, sweepEveryMs = 6 * 3600 * 1000 } = {}) {
    const run = (fn, label) => fn().catch((e) => console.warn(`[deal-room] slack ${label} failed:`, e.message));
    const t1 = setTimeout(() => run(backfillSlackChannels, 'backfill'), backfillDelayMs);
    const t2 = setTimeout(() => run(archiveSlackSweep, 'archive sweep'), backfillDelayMs + 5000);
    const t3 = setInterval(() => run(archiveSlackSweep, 'archive sweep'), sweepEveryMs);
    [t1, t2, t3].forEach((t) => t.unref && t.unref());
    return () => { clearTimeout(t1); clearTimeout(t2); clearInterval(t3); };
  }

  const DEAL_FIELDS = ['stage', 'ghl_pipeline_id', 'property_address', 'city_state', 'exit_type', 'seller_coe_date', 'jv_buyer_coe_date',
    'is_foreclosure', 'title_opened_date', 'assigned_realtor', 'drive_folder_url', 'slack_channel_id', 'assigned_dispo_rep_email', 'assigned_dispo_rep_name', 'dsm_crm_phone', 'in_escrow'];

  /** Create (or idempotently update by ghl_opportunity_id) a deal. Milestones seed only on first creation. */
  async function upsertDeal(fields, { partner }) {
    if (fields.exit_type !== undefined && fields.exit_type !== null && !EXIT_TYPES.includes(fields.exit_type)) throw new HttpError(400, 'Invalid exit_type', 'bad_exit_type');
    return db.tx(async (d) => {
      const p = await upsertPartner(d, partner);
      let deal = fields.ghl_opportunity_id
        ? (await d.query('SELECT * FROM deals WHERE ghl_opportunity_id = ?', [fields.ghl_opportunity_id]))[0] : null;
      const now = U.nowIso();
      if (deal) {
        const sets = ['jv_partner_id = ?', 'updated_at = ?'];
        const vals = [p.id, now];
        for (const k of DEAL_FIELDS) {
          if (fields[k] !== undefined && fields[k] !== null && fields[k] !== '') {
            sets.push(`${k} = ?`);
            vals.push(BOOL_FIELDS.has(k) ? (fields[k] ? 1 : 0) : (k === 'assigned_dispo_rep_email' ? U.normEmail(fields[k]) : fields[k]));
          }
        }
        if (fields.stage !== undefined && fields.stage !== null && fields.stage !== '') { sets.push('closed_at = ?'); vals.push(closedAtFor(fields.stage, deal.closed_at, now)); if (!isClosedFunded(fields.stage)) sets.push('slack_archived_at = NULL'); }
        await d.run(`UPDATE deals SET ${sets.join(', ')} WHERE id = ?`, [...vals, deal.id]);
        deal = (await d.query('SELECT * FROM deals WHERE id = ?', [deal.id]))[0];
        return { deal, partner: p, created: false };
      }
      const id = U.uuid();
      const slug = await uniqueSlug(d, fields.slug || `${fields.property_address} ${fields.city_state || ''}`);
      await d.run(`INSERT INTO deals (id, slug, ghl_opportunity_id, ghl_pipeline_id, property_address, city_state, exit_type, stage, jv_partner_id,
        seller_coe_date, jv_buyer_coe_date, is_foreclosure, title_opened_date, assigned_realtor, drive_folder_url, slack_channel_id,
        assigned_dispo_rep_email, assigned_dispo_rep_name, dsm_crm_phone, in_escrow, closed_at, created_at, updated_at)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [id, slug, fields.ghl_opportunity_id || null, fields.ghl_pipeline_id || null, fields.property_address, fields.city_state || null,
        fields.exit_type, fields.stage || null, p.id, fields.seller_coe_date || null, fields.jv_buyer_coe_date || null,
        fields.is_foreclosure ? 1 : 0, fields.title_opened_date || null, fields.assigned_realtor || null, fields.drive_folder_url || null,
        fields.slack_channel_id || null,
        fields.assigned_dispo_rep_email ? U.normEmail(fields.assigned_dispo_rep_email) : null, fields.assigned_dispo_rep_name || null, fields.dsm_crm_phone || null, fields.in_escrow ? 1 : 0, closedAtFor(fields.stage, null, now), now, now]);
      await seedDealChildren(d, id, fields._updated_by);
      deal = (await d.query('SELECT * FROM deals WHERE id = ?', [id]))[0];
      return { deal, partner: p, created: true };
    });
  }

  async function findDealByRef(ref) {
    const rows = await db.query('SELECT * FROM deals WHERE id = ? OR slug = ? OR ghl_opportunity_id = ?', [ref, ref, ref]);
    return rows[0] || null;
  }

  /**
   * Row-level scope for a user, as SQL over `deals d JOIN jv_partners p`.
   *   admin: everything | dispo rep: only deals assigned to their email/name | JV partner: only their own deals.
   */
  function scopeFor(user) {
    if (!user) return { sql: '1 = 0', params: [] };
    if (user.tier === 'admin') return { sql: '', params: [] };
    if (user.tier === 'rep') {
      return {
        sql: "(LOWER(COALESCE(d.assigned_dispo_rep_email, '')) = ? OR (d.assigned_dispo_rep_name IS NOT NULL AND LOWER(d.assigned_dispo_rep_name) = ?))",
        params: [user.email, String(user.repName || '').toLowerCase() || '\u0000'],
      };
    }
    if (user.tier === 'jv') return { sql: 'p.email = ?', params: [user.email] };
    return { sql: '1 = 0', params: [] };
  }

  /** Anything out of scope returns null so callers answer 404 (never 403). */
  async function getDealForUser(user, ref) {
    if (!user || !ref) return null;
    const sc = scopeFor(user);
    const rows = await db.query(
      `SELECT d.* FROM deals d JOIN jv_partners p ON p.id = d.jv_partner_id
       WHERE (d.id = ? OR d.slug = ?) ${sc.sql ? 'AND ' + sc.sql : ''}`, [ref, ref, ...sc.params]);
    return rows[0] || null;
  }

  async function listDealsForUser(user, filters = {}) {
    const where = []; const params = [];
    const sc = scopeFor(user);
    if (sc.sql) { where.push(sc.sql); params.push(...sc.params); }
    if (filters.stage) { where.push('d.stage = ?'); params.push(filters.stage); }
    if (EXIT_TYPES.includes(filters.exit_type)) { where.push('d.exit_type = ?'); params.push(filters.exit_type); }
    if (filters.rep) {
      where.push("(LOWER(COALESCE(d.assigned_dispo_rep_name, '')) = ? OR LOWER(COALESCE(d.assigned_dispo_rep_email, '')) = ?)");
      params.push(String(filters.rep).toLowerCase(), String(filters.rep).toLowerCase());
    }
    if (filters.q) {
      const like = '%' + String(filters.q).toLowerCase().replace(/[%_]/g, '') + '%';
      where.push('(LOWER(d.property_address) LIKE ? OR LOWER(COALESCE(d.city_state, \'\')) LIKE ? OR LOWER(COALESCE(p.name, \'\')) LIKE ? OR LOWER(p.email) LIKE ?)');
      params.push(like, like, like, like);
    }
    if (filters.jv_partner_email) { where.push('p.email = ?'); params.push(U.normEmail(filters.jv_partner_email)); }
    if (filters.updated_since) { where.push('d.updated_at >= ?'); params.push(filters.updated_since); }
    // Internal users also get the Deal Board columns (milestone statuses + live outreach totals). JV partners never do.
    const team = !!user && user.kind === 'team';
    const extra = `,
      (SELECT m.status FROM tc_milestones m WHERE m.deal_id = d.id AND m.key = 'buyer_contract') AS buyer_contract_status,
      (SELECT m.status FROM tc_milestones m WHERE m.deal_id = d.id AND m.key = 'title_opened') AS title_milestone_status${team ? `,
      s.texts_sent, s.investorlift_blasts, s.investorlift_views, s.investorlift_inquiries, s.investorlift_offers,
      s.ping_ping_calls_wavv, s.ping_ping_calls_crm, s.assigned_dispo_rep_calls, s.showings_scheduled, s.offers_received` : ''}`;
    const rows = await db.query(
      `SELECT d.*, p.name AS partner_name, p.email AS partner_email${extra} FROM deals d JOIN jv_partners p ON p.id = d.jv_partner_id
       ${team ? 'LEFT JOIN deal_outreach_stats s ON s.deal_id = d.id' : ''}
       ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY d.updated_at DESC`, params);
    return rows.map((r) => ({ ...r, ...deriveStatus(r), ...(team ? { ping_ping_calls_total: (r.ping_ping_calls_wavv || 0) + (r.ping_ping_calls_crm || 0) } : {}) }));
  }

  /* ---------------- status: escrow + title ---------------- */
  /** In escrow = explicit flag OR stage is Under Contract / Escrow / Clear to Close OR buyer_contract milestone complete. */
  function deriveStatus(row) {
    const inEscrow = !!row.in_escrow || ESCROW_STAGE_RE.test(row.stage || '') || row.buyer_contract_status === 'complete';
    const titleOpen = !!row.title_opened_date || row.title_milestone_status === 'complete';
    return { in_escrow_effective: inEscrow, title_open: titleOpen };
  }

  // ---- Live Deal Board helpers (operate on rows from listDealsForUser for a team user) ----
  const isAlert = (row, today) => coeInfo(row, today).warning;
  function masterSummary(rows, today = U.todayEastern()) {
    const c = { total: rows.length, cash: 0, novation: 0, creative: 0, wholetail: 0, in_escrow: 0, title_not_open: 0, coe_alerts: 0 };
    rows.forEach((r) => {
      if (c[r.exit_type] !== undefined) c[r.exit_type] += 1;
      if (r.in_escrow_effective) c.in_escrow += 1;
      if (!r.title_open) c.title_not_open += 1;
      if (isAlert(r, today)) c.coe_alerts += 1;
    });
    return c;
  }
  function filterMaster(rows, f = {}, today = U.todayEastern()) {
    const q = String(f.q || '').toLowerCase().trim();
    const rep = String(f.rep || '').toLowerCase();
    return rows.filter((r) => {
      if (f.exit_type && r.exit_type !== f.exit_type) return false;
      if (f.status === 'escrow' && !r.in_escrow_effective) return false;
      if (f.status === 'working' && r.in_escrow_effective) return false;
      if (f.title === 'not_open' && r.title_open) return false;
      if (f.alert === 'coe' && !isAlert(r, today)) return false;
      if (f.stage && r.stage !== f.stage) return false;
      if (rep && String(r.assigned_dispo_rep_name || '').toLowerCase() !== rep && String(r.assigned_dispo_rep_email || '').toLowerCase() !== rep) return false;
      if (q && ![r.property_address, r.city_state, r.partner_name, r.partner_email].some((v) => String(v || '').toLowerCase().includes(q))) return false;
      return true;
    });
  }
  /** Most urgent first: 5-day alerts, then soonest Seller COE, then most recently updated. */
  function sortMaster(rows, today = U.todayEastern()) {
    const key = (r) => {
      const days = r.seller_coe_date ? U.daysBetween(today, r.seller_coe_date) : null;
      return [isAlert(r, today) ? 0 : 1, days == null || days < 0 ? 1e6 : days];
    };
    return [...rows].sort((a, b) => { const ka = key(a), kb = key(b); return ka[0] - kb[0] || ka[1] - kb[1] || String(b.updated_at).localeCompare(String(a.updated_at)); });
  }

  async function distinctStages(user) {
    const sc = scopeFor(user);
    const rows = await db.query(
      `SELECT DISTINCT d.stage FROM deals d JOIN jv_partners p ON p.id = d.jv_partner_id WHERE d.stage IS NOT NULL ${sc.sql ? 'AND ' + sc.sql : ''} ORDER BY d.stage`, sc.params);
    return rows.map((r) => r.stage);
  }
  async function distinctReps() {
    const rows = await db.query("SELECT DISTINCT assigned_dispo_rep_name AS n FROM deals WHERE assigned_dispo_rep_name IS NOT NULL AND assigned_dispo_rep_name <> '' ORDER BY 1");
    return rows.map((r) => r.n);
  }

  /* ---------------- COE ---------------- */
  function coeInfo(deal, today = U.todayEastern()) {
    const sellerDays = deal.seller_coe_date ? U.daysBetween(today, deal.seller_coe_date) : null;
    const buyerDays = deal.jv_buyer_coe_date ? U.daysBetween(today, deal.jv_buyer_coe_date) : null;
    let gap = null; let ruleBroken = null;
    if (sellerDays != null && buyerDays != null) {
      gap = sellerDays - buyerDays;
      ruleBroken = !(gap >= 3 && gap <= 5);
    }
    return {
      sellerDate: deal.seller_coe_date || null, sellerDays,
      buyerDate: deal.jv_buyer_coe_date || null, buyerDays,
      gap, ruleBroken,
      warning: sellerDays != null && sellerDays >= 0 && sellerDays <= 5,
    };
  }

  /* ---------------- stats & reports ---------------- */
  function withTotal(stats) {
    if (!stats) return null;
    return { ...stats, ping_ping_calls_total: (stats.ping_ping_calls_wavv || 0) + (stats.ping_ping_calls_crm || 0) };
  }
  async function getStats(dealId) {
    return withTotal((await db.query('SELECT * FROM deal_outreach_stats WHERE deal_id = ?', [dealId]))[0]);
  }
  /**
   * Stats as a given audience may see them. The team sees the live totals (which include saved drafts).
   * JV partners get totals summed from PUBLISHED daily reports only, so unpublished numbers never leak.
   * (If a deal has no reports at all there are no drafts to leak, so the live row is used, e.g. bot-maintained totals.)
   */
  async function getStatsForRole(dealId, role, dealRec) {
    const live = (await db.query('SELECT * FROM deal_outreach_stats WHERE deal_id = ?', [dealId]))[0];
    const dsmFallback = (o) => (o && !o.assigned_dispo_rep_name && dealRec && dealRec.assigned_dispo_rep_name ? { ...o, assigned_dispo_rep_name: dealRec.assigned_dispo_rep_name } : o);
    if (role === 'team' || !live) return withTotal(dsmFallback(live));
    const all = Number((await db.query('SELECT COUNT(*) AS n FROM deal_daily_reports WHERE deal_id = ?', [dealId]))[0].n);
    if (all === 0) return withTotal(dsmFallback(live));
    const pub = await db.query('SELECT * FROM deal_daily_reports WHERE deal_id = ? AND published_to_jv = 1 ORDER BY report_date DESC, created_at DESC', [dealId]);
    const out = { ...live };
    REPORT_COUNTERS.forEach((c) => { out[c] = pub.reduce((a, r) => a + (r[c] || 0), 0); });
    const rep = pub.find((r) => r.assigned_dispo_rep_name);
    out.assigned_dispo_rep_name = rep ? rep.assigned_dispo_rep_name : (dealRec && dealRec.assigned_dispo_rep_name) || live.assigned_dispo_rep_name || null;
    const fb = pub.find((r) => r.buyer_feedback_summary);
    out.latest_feedback_summary = fb ? fb.buyer_feedback_summary : null;
    out.updated_at = pub.reduce((m, r) => (r.updated_at > m ? r.updated_at : m), pub.length ? '' : live.updated_at) || live.updated_at;
    return withTotal(out);
  }

  function intField(v, name) {
    if (v === undefined || v === null || v === '') return undefined;
    const n = typeof v === 'string' && /^-?\d+$/.test(v.trim()) ? parseInt(v, 10) : v;
    if (!Number.isInteger(n) || n < 0 || n > 1e9) throw new HttpError(400, `${name} must be a non-negative integer`, 'bad_counter');
    return n;
  }

  async function recomputeCumulative(d, dealId, updatedBy) {
    const reports = await d.query('SELECT * FROM deal_daily_reports WHERE deal_id = ? ORDER BY report_date DESC, created_at DESC', [dealId]);
    const sums = {};
    REPORT_COUNTERS.forEach((c) => { sums[c] = reports.reduce((a, r) => a + (r[c] || 0), 0); });
    const latestRep = reports.find((r) => r.assigned_dispo_rep_name);
    const latestPub = reports.find((r) => r.published_to_jv && r.buyer_feedback_summary);
    await d.run(
      `UPDATE deal_outreach_stats SET texts_sent = ?, investorlift_blasts = ?, investorlift_views = ?, investorlift_inquiries = ?, investorlift_offers = ?,
        ping_ping_calls_wavv = ?, ping_ping_calls_crm = ?, assigned_dispo_rep_calls = ?,
        assigned_dispo_rep_name = COALESCE(?, assigned_dispo_rep_name), latest_feedback_summary = COALESCE(?, latest_feedback_summary),
        updated_by = ?, updated_at = ? WHERE deal_id = ?`,
      [sums.texts_sent, sums.investorlift_blasts, sums.investorlift_views, sums.investorlift_inquiries, sums.investorlift_offers,
        sums.ping_ping_calls_wavv, sums.ping_ping_calls_crm, sums.assigned_dispo_rep_calls,
        latestRep ? latestRep.assigned_dispo_rep_name : null, latestPub ? latestPub.buyer_feedback_summary : null,
        updatedBy || 'system', U.nowIso(), dealId]);
  }

  /** Save (create or update) one EOD report. Returns { report, becamePublished }. */
  async function saveDailyReport(deal, body) {
    const dayRaw = body.day_number;
    const day = dayRaw === undefined || dayRaw === null || dayRaw === '' ? null : Number(dayRaw);
    if (day !== null && ![1, 2, 3].includes(day)) throw new HttpError(400, 'day_number must be 1, 2, 3 or null', 'bad_day');
    const reportDate = body.report_date || U.todayEastern();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(reportDate) || U.dayNumber(reportDate) == null) throw new HttpError(400, 'report_date must be YYYY-MM-DD', 'bad_date');
    const nums = {};
    REPORT_COUNTERS.forEach((c) => { nums[c] = intField(body[c], c); });
    const text = (v, max) => (v == null ? undefined : String(v).slice(0, max));
    const published = body.published_to_jv === true || body.published_to_jv === 'true' || body.published_to_jv === 1;
    const publishGiven = body.published_to_jv !== undefined;
    const by = String(body.created_by || body.updated_by || 'system').slice(0, 80);
    let becamePublished = false;

    const reportId = await db.tx(async (d) => {
      const existing = day !== null
        ? (await d.query('SELECT * FROM deal_daily_reports WHERE deal_id = ? AND day_number = ?', [deal.id, day]))[0]
        : (await d.query('SELECT * FROM deal_daily_reports WHERE deal_id = ? AND day_number IS NULL AND report_date = ?', [deal.id, reportDate]))[0];
      const now = U.nowIso();
      let id;
      if (existing) {
        id = existing.id;
        const sets = ['updated_at = ?']; const vals = [now];
        REPORT_COUNTERS.forEach((c) => { if (nums[c] !== undefined) { sets.push(`${c} = ?`); vals.push(nums[c]); } });
        ['assigned_dispo_rep_name:80', 'buyer_feedback_summary:4000', 'next_steps:4000'].forEach((s) => {
          const [k, max] = s.split(':'); const v = text(body[k], +max);
          if (v !== undefined) { sets.push(`${k} = ?`); vals.push(v); }
        });
        if (day !== null && body.report_date) { sets.push('report_date = ?'); vals.push(reportDate); }
        if (publishGiven) { sets.push('published_to_jv = ?'); vals.push(published ? 1 : 0); becamePublished = published && !existing.published_to_jv; }
        await d.run(`UPDATE deal_daily_reports SET ${sets.join(', ')} WHERE id = ?`, [...vals, id]);
      } else {
        id = U.uuid();
        await d.run(`INSERT INTO deal_daily_reports (id, deal_id, day_number, report_date, texts_sent, investorlift_blasts, investorlift_views,
          investorlift_inquiries, investorlift_offers, ping_ping_calls_wavv, ping_ping_calls_crm, assigned_dispo_rep_name, assigned_dispo_rep_calls,
          buyer_feedback_summary, next_steps, published_to_jv, created_by, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        [id, deal.id, day, reportDate, nums.texts_sent || 0, nums.investorlift_blasts || 0, nums.investorlift_views || 0, nums.investorlift_inquiries || 0,
          nums.investorlift_offers || 0, nums.ping_ping_calls_wavv || 0, nums.ping_ping_calls_crm || 0, text(body.assigned_dispo_rep_name, 80) || null,
          nums.assigned_dispo_rep_calls || 0, text(body.buyer_feedback_summary, 4000) || null, text(body.next_steps, 4000) || null,
          published ? 1 : 0, by, now, now]);
        becamePublished = published;
      }
      if (body.update_cumulative !== false) await recomputeCumulative(d, deal.id, by);
      await d.run('UPDATE deals SET updated_at = ? WHERE id = ?', [now, deal.id]);
      return id;
    });
    const report = (await db.query('SELECT * FROM deal_daily_reports WHERE id = ?', [reportId]))[0];
    bus.emit('deal:' + deal.id, { type: 'report' });
    return { report, becamePublished };
  }

  async function setReportPublished(deal, reportId, published, by) {
    const r = (await db.query('SELECT * FROM deal_daily_reports WHERE id = ? AND deal_id = ?', [reportId, deal.id]))[0];
    if (!r) throw new HttpError(404, 'Not found');
    await db.tx(async (d) => {
      await d.run('UPDATE deal_daily_reports SET published_to_jv = ?, updated_at = ? WHERE id = ?', [published ? 1 : 0, U.nowIso(), reportId]);
      await recomputeCumulative(d, deal.id, by);
    });
    bus.emit('deal:' + deal.id, { type: 'report' });
    return { becamePublished: published && !r.published_to_jv };
  }

  /** JV partners: published reports only, filtered in SQL. */
  async function listReports(deal, role) {
    const sql = `SELECT * FROM deal_daily_reports WHERE deal_id = ? ${role === 'team' ? '' : 'AND published_to_jv = 1'}
      ORDER BY (CASE WHEN day_number IS NULL THEN 1 ELSE 0 END), day_number, report_date DESC, created_at DESC`;
    return (await db.query(sql, [deal.id])).map((r) => ({ ...r, published_to_jv: !!r.published_to_jv, ping_ping_calls_total: r.ping_ping_calls_wavv + r.ping_ping_calls_crm }));
  }

  /* ---------------- milestones ---------------- */
  async function listMilestones(deal) {
    return db.query('SELECT * FROM tc_milestones WHERE deal_id = ? ORDER BY sort_order', [deal.id]);
  }
  async function updateMilestone(d, dealId, { key, status, notes }, by) {
    const m = (await d.query('SELECT * FROM tc_milestones WHERE deal_id = ? AND key = ?', [dealId, key]))[0];
    if (!m) throw new HttpError(400, `Unknown milestone key: ${key}`, 'bad_milestone');
    if (status !== undefined && !MILESTONE_STATUSES.includes(status)) throw new HttpError(400, `Invalid milestone status: ${status}`, 'bad_status');
    await d.run('UPDATE tc_milestones SET status = ?, notes = ?, updated_by = ?, updated_at = ? WHERE id = ?',
      [status !== undefined ? status : m.status, notes !== undefined ? String(notes).slice(0, 1000) : m.notes, by, U.nowIso(), m.id]);
  }

  /** GHL sync: apply non-blank statuses only; notes untouched; no write unless the status actually changed. Returns changed keys. */
  async function syncMilestonesFromGhl(deal, statuses) {
    const changed = [];
    const entries = Object.entries(statuses || {}).filter(([k, v]) => MILESTONES.some(([mk]) => mk === k) && MILESTONE_STATUSES.includes(v));
    if (!entries.length) return changed;
    await db.tx(async (d) => {
      for (const [key, status] of entries) {
        // eslint-disable-next-line no-await-in-loop
        const m = (await d.query('SELECT * FROM tc_milestones WHERE deal_id = ? AND key = ?', [deal.id, key]))[0];
        if (!m || m.status === status) continue;
        // eslint-disable-next-line no-await-in-loop
        await d.run('UPDATE tc_milestones SET status = ?, updated_by = ?, updated_at = ? WHERE id = ?', [status, 'ghl-sync', U.nowIso(), m.id]);
        changed.push(key);
      }
    });
    if (changed.length) { await db.run('UPDATE deals SET updated_at = ? WHERE id = ?', [U.nowIso(), deal.id]); bus.emit('deal:' + deal.id, { type: 'update' }); }
    return changed;
  }

  /** Admin UI: set one milestone's status/notes (same validation as the bot API). */
  async function setMilestone(deal, key, { status, notes }, by) {
    await db.tx(async (d) => { await updateMilestone(d, deal.id, { key, status, notes }, by); });
    await db.run('UPDATE deals SET updated_at = ? WHERE id = ?', [U.nowIso(), deal.id]);
    bus.emit('deal:' + deal.id, { type: 'update' });
  }

  /* ---------------- messages ---------------- */
  async function listMessages(deal, role, afterIso) {
    // Visibility is enforced in the query, not in the UI.
    const where = ['deal_id = ?']; const params = [deal.id];
    if (role !== 'team') where.push("visibility = 'public_to_jv'");
    if (afterIso) { where.push('created_at >= ?'); params.push(afterIso); }
    return db.query(`SELECT * FROM deal_messages WHERE ${where.join(' AND ')} ORDER BY created_at, id LIMIT 500`, params);
  }

  async function addMessage(deal, { sender_role, sender_name, body, visibility, attachment_url, slack_ts }) {
    if (!SENDER_ROLES.includes(sender_role)) throw new HttpError(400, 'Invalid sender_role');
    const text = String(body == null ? '' : body).trim();
    if (!text) throw new HttpError(400, 'Message body is required', 'empty');
    if (text.length > MAX_BODY) throw new HttpError(400, `Message is too long (max ${MAX_BODY} characters)`, 'too_long');
    if (attachment_url && !U.isHttpUrl(attachment_url)) throw new HttpError(400, 'Attachment link must be an http(s) URL', 'bad_url');
    const vis = visibility === 'public_to_jv' ? 'public_to_jv' : 'internal_only';
    const id = U.uuid();
    const created = U.nowIso();
    await db.run('INSERT INTO deal_messages (id, deal_id, sender_role, sender_name, body, visibility, attachment_url, slack_ts, created_at) VALUES (?,?,?,?,?,?,?,?,?)',
      [id, deal.id, sender_role, String(sender_name || '').slice(0, 80) || null, text, vis, attachment_url || null, slack_ts || null, created]);
    await db.run('UPDATE deals SET updated_at = ? WHERE id = ?', [created, deal.id]);
    const msg = (await db.query('SELECT * FROM deal_messages WHERE id = ?', [id]))[0];
    bus.emit('deal:' + deal.id, { type: 'message', visibility: vis });
    return msg;
  }

  async function markRead(deal, email) {
    const now = U.nowIso();
    await db.run('INSERT INTO deal_reads (deal_id, email, last_read_at) VALUES (?,?,?) ON CONFLICT (deal_id, email) DO UPDATE SET last_read_at = excluded.last_read_at', [deal.id, email, now]);
  }
  async function unreadCounts(user, dealIds) {
    const out = {};
    for (const id of dealIds) {
      const r = (await db.query('SELECT last_read_at FROM deal_reads WHERE deal_id = ? AND email = ?', [id, user.email]))[0];
      const since = r ? r.last_read_at : '1970-01-01T00:00:00.000Z';
      const q = user.kind === 'team'
        ? "SELECT COUNT(*) AS n FROM deal_messages WHERE deal_id = ? AND created_at > ? AND sender_role = 'jv_partner'"
        : "SELECT COUNT(*) AS n FROM deal_messages WHERE deal_id = ? AND created_at > ? AND sender_role <> 'jv_partner' AND visibility = 'public_to_jv'";
      out[id] = Number((await db.query(q, [id, since]))[0].n);
    }
    return out;
  }

  /* ---------------- snapshot (bot / internal) ---------------- */
  async function snapshot(deal, role = 'team') {
    const partner = (await db.query('SELECT id, email, name, phone, ghl_contact_id, created_at FROM jv_partners WHERE id = ?', [deal.jv_partner_id]))[0];
    const milestones = await listMilestones(deal);
    const ms = (k) => (milestones.find((m) => m.key === k) || {}).status;
    return {
      deal: { ...deal, is_foreclosure: !!deal.is_foreclosure, in_escrow: !!deal.in_escrow },
      jv_partner: partner,
      coe: coeInfo(deal),
      status: deriveStatus({ ...deal, buyer_contract_status: ms('buyer_contract'), title_milestone_status: ms('title_opened') }),
      outreach: await getStatsForRole(deal.id, role, deal),
      daily_reports: await listReports(deal, role),
      milestones,
      messages: await listMessages(deal, role),
    };
  }

  /* ---------------- notifications ---------------- */
  async function throttleOk(dealId, recipient) {
    const row = (await db.query('SELECT last_sent_at FROM notify_throttle WHERE deal_id = ? AND recipient = ?', [dealId, recipient]))[0];
    const now = Date.now();
    if (row && now - Date.parse(row.last_sent_at) < config.notifyThrottleMs) return false;
    await db.run('INSERT INTO notify_throttle (deal_id, recipient, last_sent_at) VALUES (?,?,?) ON CONFLICT (deal_id, recipient) DO UPDATE SET last_sent_at = excluded.last_sent_at',
      [dealId, recipient, new Date(now).toISOString()]);
    return true;
  }
  /** Small channel interface: add an SMS channel later by pushing onto `channels`. */
  const channels = [{ name: 'email', send: (to, subject, text) => mailer.send({ to, subject, text }) }];
  async function notify(to, subject, text) { for (const ch of channels) await ch.send(to, subject, text); }

  /** Recipients for a team alert: novations -> novation inbox; every other exit -> dispo inbox; plus the assigned DSM. Deduplicated. */
  function teamRecipients(deal) {
    const list = [deal.exit_type === 'novation' ? config.novationNotifyEmail : config.cashNotifyEmail];
    if (deal.assigned_dispo_rep_email) list.push(deal.assigned_dispo_rep_email);
    const seen = new Set();
    return list.map((e) => String(e || '').trim()).filter((e) => {
      const k = e.toLowerCase();
      if (!e || seen.has(k)) return false;
      seen.add(k); return true;
    });
  }
  async function notifyTeam(deal, what) {
    let sent = false;
    for (const to of teamRecipients(deal)) {
      try {
        if (!(await throttleOk(deal.id, to))) continue;
        await notify(to, `Deal Room: ${what} on ${deal.property_address}`,
          `${what} on ${deal.property_address}.\n\nOpen: ${config.baseUrl}/deal-room/${deal.slug}\n`);
        sent = true;
      } catch (e) { console.error('[deal-room] notifyTeam failed for', to + ':', e.message); }
    }
    return sent;
  }
  async function notifyJv(deal, what) {
    try {
      const p = (await db.query('SELECT email FROM jv_partners WHERE id = ?', [deal.jv_partner_id]))[0];
      if (!p || !(await throttleOk(deal.id, p.email))) return false;
      await notify(p.email, `New update on ${deal.property_address}`,
        `${what} on ${deal.property_address}.\n\nSign in to your Deal Room: ${config.baseUrl}/deal-room/${deal.slug}\n`);
      return true;
    } catch (e) { console.error('[deal-room] notifyJv failed:', e.message); return false; }
  }

  /* ---------------- bot update ---------------- */
  async function applyBotUpdate(deal, body) {
    const by = String(body.updated_by || 'bot').slice(0, 80);
    const o = body.outreach;
    let messageRow = null;
    await db.tx(async (d) => {
      if (o !== undefined) {
        if (typeof o !== 'object' || o === null) throw new HttpError(400, 'outreach must be an object');
        const cur = (await d.query('SELECT * FROM deal_outreach_stats WHERE deal_id = ?', [deal.id]))[0];
        const next = {};
        COUNTERS.forEach((c) => { next[c] = cur[c]; });
        if (o.set) {
          for (const [k, v] of Object.entries(o.set)) {
            if (k === 'ping_ping_calls_total') throw new HttpError(400, 'ping_ping_calls_total is computed and cannot be written', 'computed_field');
            if (k === 'assigned_dispo_rep_name') { next[k] = String(v).slice(0, 80); continue; }
            if (!COUNTERS.includes(k)) throw new HttpError(400, `Unknown outreach field: ${k}`, 'bad_field');
            next[k] = intField(v, k);
          }
        }
        if (o.increment) {
          for (const [k, v] of Object.entries(o.increment)) {
            if (k === 'ping_ping_calls_total') throw new HttpError(400, 'ping_ping_calls_total is computed and cannot be written', 'computed_field');
            if (!COUNTERS.includes(k)) throw new HttpError(400, `Unknown outreach field: ${k}`, 'bad_field');
            if (!Number.isInteger(v)) throw new HttpError(400, `${k} increment must be an integer`, 'bad_counter');
            next[k] = Math.max(0, (next[k] || 0) + v); // counters can never go negative
          }
        }
        const repName = Object.prototype.hasOwnProperty.call(next, 'assigned_dispo_rep_name') ? next.assigned_dispo_rep_name : cur.assigned_dispo_rep_name;
        await d.run(
          `UPDATE deal_outreach_stats SET ${COUNTERS.map((c) => c + ' = ?').join(', ')}, assigned_dispo_rep_name = ?,
           latest_feedback_summary = COALESCE(?, latest_feedback_summary), updated_by = ?, updated_at = ? WHERE deal_id = ?`,
          [...COUNTERS.map((c) => next[c]), repName, o.latest_feedback_summary != null ? String(o.latest_feedback_summary).slice(0, 4000) : null, by, U.nowIso(), deal.id]);
      }
      if (body.milestones !== undefined) {
        if (!Array.isArray(body.milestones)) throw new HttpError(400, 'milestones must be an array');
        for (const m of body.milestones) await updateMilestone(d, deal.id, m, by);
      }
      if (body.deal !== undefined) {
        const sets = []; const vals = [];
        const allowed = ['stage', 'seller_coe_date', 'jv_buyer_coe_date', 'drive_folder_url', 'slack_channel_id', 'assigned_realtor', 'title_opened_date', 'is_foreclosure', 'city_state', 'assigned_dispo_rep_email', 'assigned_dispo_rep_name', 'dsm_crm_phone', 'in_escrow', 'exit_type'];
        for (const [k, v] of Object.entries(body.deal || {})) {
          if (!allowed.includes(k)) throw new HttpError(400, `Unknown deal field: ${k}`, 'bad_field');
          if (k.endsWith('_date') && v && (!/^\d{4}-\d{2}-\d{2}$/.test(v) || U.dayNumber(v) == null)) throw new HttpError(400, `${k} must be YYYY-MM-DD`);
          if (k === 'exit_type' && !EXIT_TYPES.includes(v)) throw new HttpError(400, 'exit_type must be one of: ' + EXIT_TYPES.join(', '), 'bad_exit_type');
          if (k === 'drive_folder_url' && v && !U.isHttpUrl(v)) throw new HttpError(400, 'drive_folder_url must be http(s)');
          sets.push(`${k} = ?`); vals.push(BOOL_FIELDS.has(k) ? (v === true || /^(true|yes|y|1)$/i.test(String(v)) ? 1 : 0) : (v === '' || v == null ? null : (k === 'assigned_dispo_rep_email' ? U.normEmail(v) : v)));
        }
        if (Object.prototype.hasOwnProperty.call(body.deal, 'stage')) {
          const cur = (await d.query('SELECT closed_at FROM deals WHERE id = ?', [deal.id]))[0];
          sets.push('closed_at = ?'); vals.push(closedAtFor(body.deal.stage, cur && cur.closed_at, U.nowIso()));
          if (!isClosedFunded(body.deal.stage)) sets.push('slack_archived_at = NULL');
        }
        if (sets.length) await d.run(`UPDATE deals SET ${sets.join(', ')}, updated_at = ? WHERE id = ?`, [...vals, U.nowIso(), deal.id]);
      }
      await d.run('UPDATE deals SET updated_at = ? WHERE id = ?', [U.nowIso(), deal.id]);
    });
    if (body.message) {
      const m = body.message;
      messageRow = await addMessage(deal, {
        sender_role: 'bot_update', sender_name: m.sender_name || by, body: m.body,
        visibility: m.visibility === 'public_to_jv' ? 'public_to_jv' : 'internal_only', attachment_url: m.attachment_url,
      });
      if (messageRow.visibility === 'public_to_jv') notifyJv(deal, 'New message');
    }
    bus.emit('deal:' + deal.id, { type: 'update' });
    if (body.deal !== undefined) await syncSlackForDeal(deal);
    return { message: messageRow };
  }

  async function audit(source, payload, status) {
    try {
      const clean = redact(payload);
      await db.run('INSERT INTO webhook_audit_log (id, source, payload_json, status, created_at) VALUES (?,?,?,?,?)',
        [U.uuid(), source, JSON.stringify(clean).slice(0, 20000), String(status), U.nowIso()]);
    } catch (e) { console.error('[deal-room] audit failed:', e.message); }
  }

  return {
    db, bus, HttpError, COUNTERS, MILESTONES, MILESTONE_STATUSES, SENDER_ROLES,
    isClosedStage, isClosedFunded, syncSlackForDeal, backfillSlackChannels, archiveSlackSweep, startSlackJobs, isArchivedDeal, splitArchived, upsertPartner, upsertDeal, findDealByRef, getDealForUser, listDealsForUser, distinctStages, distinctReps, scopeFor, deriveStatus, masterSummary, filterMaster, sortMaster, EXIT_TYPES, coeInfo, getStats, getStatsForRole, withTotal, setMilestone,
    saveDailyReport, setReportPublished, listReports, recomputeCumulative, listMilestones, updateMilestone, syncMilestonesFromGhl,
    listMessages, addMessage, markRead, unreadCounts, snapshot, notifyTeam, teamRecipients, notifyJv, applyBotUpdate, audit, slack,
  };
}

const SECRET_KEYS = /secret|token|authorization|password|api[-_]?key|x-deal-room-secret|signature/i;
function redact(v, depth = 0) {
  if (v == null || depth > 6) return v;
  if (Array.isArray(v)) return v.slice(0, 100).map((x) => redact(x, depth + 1));
  if (typeof v === 'object') {
    const o = {};
    for (const [k, val] of Object.entries(v)) o[k] = SECRET_KEYS.test(k) ? '[redacted]' : redact(val, depth + 1);
    return o;
  }
  return typeof v === 'string' && v.length > 2000 ? v.slice(0, 2000) + '…' : v;
}

module.exports = { createDomain, HttpError, redact, COUNTERS, MILESTONES, EXIT_TYPES };

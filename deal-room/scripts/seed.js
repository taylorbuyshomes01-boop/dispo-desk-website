'use strict';
/** Idempotent sample data: 4 deals (cash, novation, creative, wholetail) with example.com partners only. Run: npm run seed:deal-room */
const U = require('../src/util');

async function seedDealRoom({ domain, db }) {
  const today = U.todayEastern();
  const out = {};

  /* ---- 1. Cash deal ---- */
  const cash = await domain.upsertDeal({
    ghl_opportunity_id: 'seed-cash-001', ghl_pipeline_id: 'seed-cash-pipeline', property_address: '123 Sample Oak St', city_state: 'Macon, GA',
    exit_type: 'cash', stage: 'Marketing Live', seller_coe_date: U.addDays(today, 21), jv_buyer_coe_date: U.addDays(today, 17),
    is_foreclosure: false, title_opened_date: U.addDays(today, -1), assigned_realtor: null,
    assigned_dispo_rep_email: 'marcus@example.com', assigned_dispo_rep_name: 'Marcus', _updated_by: 'seed',
  }, { partner: { email: 'cash.partner@example.com', name: 'Sample Cash Partner', phone: '555-010-0101' } });
  out.cash = cash.deal;

  await db.tx(async (d) => {
    for (const m of [
      { key: 'jv_agreement', status: 'complete', notes: 'Signed and countersigned.' },
      { key: 'seller_intro', status: 'complete', notes: 'Intro call done within 24h.' },
      { key: 'title_opened', status: 'complete', notes: 'Opened with Sample Title Co.' },
      { key: 'seller_info_sheet', status: 'in_progress', notes: 'Waiting on seller to return the sheet.' },
      { key: 'prep_photos_mls', status: 'complete', notes: 'Photos done; buyer marketing live.' },
    ]) await domain.updateMilestone(d, cash.deal.id, m, 'seed');
  });
  await domain.saveDailyReport(cash.deal, {
    created_by: 'seed', day_number: 1, report_date: U.addDays(today, -2), texts_sent: 160, investorlift_blasts: 2, investorlift_views: 88,
    investorlift_inquiries: 9, investorlift_offers: 0, ping_ping_calls_wavv: 38, ping_ping_calls_crm: 15,
    assigned_dispo_rep_name: 'Marcus', assigned_dispo_rep_calls: 22,
    buyer_feedback_summary: '9 inquiries; buyers like the layout and lot, two asked about the roof age.',
    next_steps: 'Day 2: second InvestorLift blast and follow-up calls to warm buyers.', published_to_jv: true,
  });
  await domain.saveDailyReport(cash.deal, {
    created_by: 'seed', day_number: 2, report_date: U.addDays(today, -1), texts_sent: 140, investorlift_blasts: 1, investorlift_views: 74,
    investorlift_inquiries: 7, investorlift_offers: 1, ping_ping_calls_wavv: 31, ping_ping_calls_crm: 12,
    assigned_dispo_rep_name: 'Marcus', assigned_dispo_rep_calls: 19,
    buyer_feedback_summary: 'First offer received; two showings requested for the weekend.',
    next_steps: 'Day 3: push showings, follow up with the offer buyer, new text blast to the cash list.', published_to_jv: true,
  });
  await db.run('UPDATE deal_outreach_stats SET showings_scheduled = 2, offers_received = 1 WHERE deal_id = ?', [cash.deal.id]);

  /* ---- 2. Novation deal (Seller COE 4 days out -> 5-Day warning shows) ---- */
  const nov = await domain.upsertDeal({
    ghl_opportunity_id: 'seed-novation-001', ghl_pipeline_id: 'FdrX2oRqM9wm5j3Mg6UL', property_address: '456 Example Maple Ave', city_state: 'Atlanta, GA',
    exit_type: 'novation', stage: 'Under Contract', seller_coe_date: U.addDays(today, 4), jv_buyer_coe_date: U.addDays(today, 1),
    is_foreclosure: true, title_opened_date: U.addDays(today, -10), assigned_realtor: 'Sample Realtor', assigned_dispo_rep_email: 'dana@example.com', assigned_dispo_rep_name: 'Dana', drive_folder_url: 'https://drive.google.com/drive/folders/example',
    _updated_by: 'seed',
  }, { partner: { email: 'novation.partner@example.com', name: 'Sample Novation Partner', phone: '555-010-0202' } });
  out.novation = nov.deal;
  await db.tx(async (d) => {
    for (const m of [
      { key: 'jv_agreement', status: 'complete', notes: 'Signed.' }, { key: 'seller_intro', status: 'complete' },
      { key: 'title_opened', status: 'complete', notes: 'Foreclosure: opened immediately.' }, { key: 'seller_info_sheet', status: 'complete' },
      { key: 'alta_payoffs', status: 'in_progress', notes: 'Payoff letters requested.' }, { key: 'prep_photos_mls', status: 'complete' },
      { key: 'buyer_contract', status: 'complete', notes: 'Retail buyer under contract.' }, { key: 'clear_to_close', status: 'blocked', notes: 'Waiting on final settlement statement.' },
    ]) await domain.updateMilestone(d, nov.deal.id, m, 'seed');
  });
  await domain.saveDailyReport(nov.deal, {
    created_by: 'seed', day_number: 1, report_date: U.addDays(today, -12), texts_sent: 210, investorlift_blasts: 2, investorlift_views: 120,
    investorlift_inquiries: 14, investorlift_offers: 2, ping_ping_calls_wavv: 45, ping_ping_calls_crm: 20,
    assigned_dispo_rep_name: 'Marcus', assigned_dispo_rep_calls: 28,
    buyer_feedback_summary: 'Strong retail interest; MLS listing prep started.', next_steps: 'Day 2: list on MLS and keep buyer outreach going.', published_to_jv: true,
  });
  await domain.saveDailyReport(nov.deal, { // draft: must stay hidden from the JV partner
    created_by: 'seed', day_number: 2, report_date: U.addDays(today, -11), texts_sent: 95, investorlift_blasts: 1, investorlift_views: 60,
    investorlift_inquiries: 6, investorlift_offers: 1, ping_ping_calls_wavv: 22, ping_ping_calls_crm: 9,
    assigned_dispo_rep_name: 'Marcus', assigned_dispo_rep_calls: 14,
    buyer_feedback_summary: 'DRAFT: two retail offers, waiting on approval to share.', next_steps: 'Review with Joey before publishing.', published_to_jv: false,
  });

  /* ---- 3. Creative deal (title NOT open yet: still visible from Day 1) ---- */
  const cre = await domain.upsertDeal({
    ghl_opportunity_id: 'seed-creative-001', property_address: '789 Sample Sub2 Ln', city_state: 'Columbus, GA', exit_type: 'creative', stage: 'Intake',
    seller_coe_date: U.addDays(today, 30), jv_buyer_coe_date: U.addDays(today, 26), assigned_dispo_rep_email: 'marcus@example.com', assigned_dispo_rep_name: 'Marcus', _updated_by: 'seed',
  }, { partner: { email: 'creative.partner@example.com', name: 'Sample Creative Partner', phone: '555-010-0303' } });
  out.creative = cre.deal;
  await domain.saveDailyReport(cre.deal, { created_by: 'seed', day_number: 1, report_date: today, texts_sent: 60, investorlift_blasts: 1, investorlift_views: 20,
    investorlift_inquiries: 2, ping_ping_calls_wavv: 10, ping_ping_calls_crm: 4, assigned_dispo_rep_name: 'Marcus', assigned_dispo_rep_calls: 8,
    buyer_feedback_summary: 'Early interest from two Sub2 buyers.', next_steps: 'Qualify buyers and confirm seller terms.', published_to_jv: true });

  /* ---- 4. Wholetail deal (explicitly flagged in escrow) ---- */
  const wt = await domain.upsertDeal({
    ghl_opportunity_id: 'seed-wholetail-001', property_address: '321 Example Wholetail Ct', city_state: 'Warner Robins, GA', exit_type: 'wholetail', stage: 'Marketing Live',
    seller_coe_date: U.addDays(today, 9), jv_buyer_coe_date: U.addDays(today, 5), title_opened_date: U.addDays(today, -3), in_escrow: true,
    assigned_dispo_rep_email: 'dana@example.com', assigned_dispo_rep_name: 'Dana', _updated_by: 'seed',
  }, { partner: { email: 'wholetail.partner@example.com', name: 'Sample Wholetail Partner', phone: '555-010-0404' } });
  out.wholetail = wt.deal;

  /* ---- messages (only seeded once per deal) ---- */
  for (const [deal, msgs] of [
    [cash.deal, [
      { sender_role: 'dispo', sender_name: 'Joey', body: 'Welcome to your Deal Room! We are live with buyers.', visibility: 'public_to_jv' },
      { sender_role: 'jv_partner', sender_name: 'Sample Cash Partner', body: 'Thanks! Seller is available for showings after 4pm.', visibility: 'public_to_jv' },
      { sender_role: 'tc', sender_name: 'Esther', body: 'Title opened. Waiting on the seller info sheet.', visibility: 'public_to_jv' },
      { sender_role: 'dispo', sender_name: 'Joey', body: 'INTERNAL: seller is slow to respond; ask Esther to call twice this week.', visibility: 'internal_only' },
    ]],
    [nov.deal, [
      { sender_role: 'dispo', sender_name: 'Joey', body: 'Your Seller COE is 4 days out. We are tracking the final settlement statement.', visibility: 'public_to_jv' },
      { sender_role: 'jv_partner', sender_name: 'Sample Novation Partner', body: 'Great. Anything you need from me?', visibility: 'public_to_jv' },
      { sender_role: 'tc', sender_name: 'Esther', body: 'INTERNAL: payoff letter is late. Escalate to title today.', visibility: 'internal_only' },
    ]],
  ]) {
    const n = Number((await db.query('SELECT COUNT(*) AS n FROM deal_messages WHERE deal_id = ?', [deal.id]))[0].n);
    if (n === 0) for (const m of msgs) await domain.addMessage(deal, m);
  }
  return out;
}

module.exports = { seedDealRoom };

if (require.main === module) {
  (async () => {
    const { createApp } = require('../src/server');
    const { ctx, close } = await createApp();
    const out = await seedDealRoom(ctx);
    console.log('Seeded sample deals:');
    console.log(`  Cash:     ${ctx.config.baseUrl}/deal-room/${out.cash.slug}  (cash.partner@example.com)`);
    console.log(`  Novation: ${ctx.config.baseUrl}/deal-room/${out.novation.slug}  (novation.partner@example.com)`);
    console.log(`  Creative: ${ctx.config.baseUrl}/deal-room/${out.creative.slug}  (creative.partner@example.com)`);
    console.log(`  Wholetail: ${ctx.config.baseUrl}/deal-room/${out.wholetail.slug}  (wholetail.partner@example.com)`);
    await close();
  })().catch((e) => { console.error(e); process.exit(1); });
}

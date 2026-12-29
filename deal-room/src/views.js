'use strict';
const U = require('./util');
const E = U.escapeHtml;
const num = (n) => Number(n || 0).toLocaleString('en-US');

const ROLE_LABELS = { jv_partner: 'JV Partner', joey: 'Joey', dispo: 'Dispo Desk', tc: 'Transaction Coordinator', bot_update: 'Automated Update' };
// Inside the Deal Room exit types are always labelled Cash / Novations (the public site keeps "Market Advantage Partnership").
const EXIT_LABEL = { cash: 'Cash', novation: 'Novations', creative: 'Creative', wholetail: 'Wholetails' };
const EXIT_CLASS = { cash: 'dr-badge-green', novation: 'dr-badge-gold', creative: 'dr-badge-creative', wholetail: 'dr-badge-wholetail' };
const STATUS_LABEL = { complete: 'Complete', in_progress: 'In Progress', pending: 'Pending', blocked: 'Blocked' };

// Runs in <head> before first paint so the saved theme never flashes. Allowed by CSP via its sha256 (see THEME_SCRIPT_HASH).
const THEME_SCRIPT = "(function(){try{var t=localStorage.getItem('dealroom-theme');document.documentElement.setAttribute('data-theme',t==='light'?'light':'dark');}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();";
const THEME_SCRIPT_HASH = "'sha256-" + require('crypto').createHash('sha256').update(THEME_SCRIPT).digest('base64') + "'";
const THEME_SWITCH = `<button type="button" class="dr-theme-switch" id="dr-theme-switch" role="switch" aria-checked="true" aria-label="Toggle light or dark mode">
          <svg class="dr-theme-ico dr-theme-ico-sun" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
          <svg class="dr-theme-ico dr-theme-ico-moon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>
          <span class="dr-theme-knob" aria-hidden="true"></span>
        </button>`;

function layout({ title, body, user, wide }) {
  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8">
  <script>${THEME_SCRIPT}</script>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex, nofollow, noarchive">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <title>${E(title)} | Dispo Desk Deal Room</title>
  <link rel="icon" type="image/png" href="/favicon.png">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Oswald:wght@400;500;600;700&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/css/styles.css?v=92">
  <link rel="stylesheet" href="/deal-room/assets/deal-room.css?v=4">
</head>
<body class="dr-body">
  <header class="nav scrolled dr-nav" id="nav">
    <div class="nav-inner">
      <a href="/deal-room" class="nav-logo" aria-label="Deal Room home">
        <img src="/images/logo.png" alt="Dispo Desk Logo" class="nav-logo-img" width="42" height="42">
        <div class="nav-logo-text"><span class="nav-logo-main">Dispo Desk</span><span class="nav-logo-sub">Your Profits Partner</span></div>
      </a>
      <div class="dr-nav-actions">
        ${THEME_SWITCH}
        ${user ? `<span class="dr-nav-user">${E(user.name || user.email)}${user.tier === 'admin' ? ' · Admin' : user.tier === 'rep' ? ' · DSM' : ''}</span>
        <form method="post" action="/deal-room/logout" class="dr-inline-form"><button class="btn btn-outline btn-sm" type="submit">Log out</button></form>`
    : '<a href="/" class="nav-link">godispodesk.com</a>'}
      </div>
    </div>
  </header>
  <main class="dr-main${wide ? ' dr-wide' : ''}">
${body}
  </main>
  <footer class="footer" aria-label="Site footer"><div class="footer-bottom">
    <p class="footer-copy">&copy; 2026 Dispo Desk / LSC Home Investments. Private Deal Room &mdash; Faith guides everything.</p>
  </div></footer>
  <script src="/deal-room/assets/deal-room.js?v=2" defer></script>
</body>
</html>`;
}

const EMAIL_WARNING = 'WARNING: Only use the exact email address you used when submitting your deal to the JV Portal to view your live deals and communicate with the team.';
function warningBanner() {
  return `<p class="dr-warning" role="note"><strong>${E(EMAIL_WARNING)}</strong></p>`;
}

function emptyDeals(user) {
  return `<div class="dr-card dr-card-gold dr-empty-state">
    ${warningBanner()}
    <p>We could not find any live deals for <strong>${E(user.email)}</strong>.</p>
    <form method="post" action="/deal-room/logout" class="dr-form"><button class="btn btn-primary btn-block" type="submit">Sign in with a different email</button></form>
    <p class="dr-small dr-muted">Need help? <a href="mailto:dispo@lschomeinvestments.org">dispo@lschomeinvestments.org</a> &middot; <a href="tel:+14709422958">(470) 942-2958</a></p>
  </div>`;
}

const DRIVE_PREVIEW = 'https://drive.google.com/file/d/';
const WELCOME_VIDEO = { id: '14FicTIq62i4Y6YdhHA19yr1XEa7em99E', title: 'Welcome to the Dispo Desk Deal Room (Megan)' };
const TRAINING_VIDEOS = [
  { id: '1qgKP_TaUp2avBUk8FICrzjNIYulbiOV1', title: '01 \u2014 How to JV Cash Deals (Megan)' },
  { id: '1zQljWsjgcOMqBe4inKhk7cXBtGOO2kaZ', title: '02 \u2014 How to JV Novations (Megan)' },
  { id: '1qrV9ajwVf8m3_decjor1wFG0-jL42Wud', title: '03 \u2014 How Your Deal Room Works (Megan)' },
  { id: '11Q6jJjTU_LC4tjGuU0SudAr3sV5MSuzf', title: '05 \u2014 Meet Dakota, Chief Operations Officer' },
  { id: '1f1q2l2juT068Hv16KjZq1aPDfOf1ucZ_', title: '06 \u2014 Meet The Admiral, Chief of Staff' },
];
function videoEmbed(v, { eager = false } = {}) {
  return `<figure class="dr-video">
    <div class="dr-video-frame"><iframe src="${DRIVE_PREVIEW}${E(v.id)}/preview" title="${E(v.title)}" loading="${eager ? 'eager' : 'lazy'}" allow="autoplay; fullscreen" allowfullscreen referrerpolicy="no-referrer"></iframe></div>
    <figcaption>${E(v.title)}</figcaption>
  </figure>`;
}
function trainingSection() {
  return `<section class="dr-card dr-training" id="training" aria-labelledby="training-h">
    <span class="section-label">Welcome, Training &amp; Meet Your Team</span>
    <h2 class="dr-h2" id="training-h">Start Here: Watch These <span class="text-gold">5 Short Videos</span></h2>
    <div class="dr-video-grid">${TRAINING_VIDEOS.map((v) => videoEmbed(v)).join('')}</div>
  </section>`;
}

function loginPage({ message, error } = {}) {
  return layout({
    title: 'Sign in',
    body: `<section class="dr-narrow">
  <div class="dr-card dr-card-gold">
    <span class="section-label">Private Deal Room</span>
    <h1 class="dr-h1">Sign in to your <span class="text-gold">Deal Room</span></h1>
    <p class="dr-muted">Enter the email you used on your deal. We will email you a secure, one-time sign-in link. No password needed.</p>
    ${message ? `<p class="dr-notice" role="status">${E(message)}</p>` : ''}
    ${error ? `<p class="dr-alert" role="alert">${E(error)}</p>` : ''}
    ${warningBanner()}
    ${videoEmbed(WELCOME_VIDEO, { eager: true })}
    <form method="post" action="/deal-room/auth/request" class="dr-form" autocomplete="on">
      <label for="email" class="dr-label">Email address</label>
      <input class="dr-input" id="email" name="email" type="email" required maxlength="254" autocomplete="email" inputmode="email" placeholder="you@example.com">
      <button class="btn btn-primary btn-block" type="submit">Email Me a Sign-In Link</button>
    </form>
  </div>
</section>`,
  });
}

function verifyConfirmPage(token) {
  return layout({
    title: 'Continue',
    body: `<section class="dr-narrow"><div class="dr-card dr-card-gold">
    <span class="section-label">Almost There</span>
    <h1 class="dr-h1">Open your <span class="text-gold">Deal Room</span></h1>
    <p class="dr-muted">Tap the button to finish signing in. This link works once.</p>
    <form method="post" action="/deal-room/auth/verify" class="dr-form">
      <input type="hidden" name="token" value="${E(token)}">
      <button class="btn btn-primary btn-block" type="submit">Continue to My Deal Room</button>
    </form></div></section>`,
  });
}

function badge(deal) {
  return `<span class="dr-badge ${EXIT_CLASS[deal.exit_type] || 'dr-badge-muted'}">${E(EXIT_LABEL[deal.exit_type] || deal.exit_type)}</span>`;
}

/** Title Open / Title Not Open (always shown so a deal is visible from Day 1) + In Escrow. */
function statusBadges(st) {
  return `${st.title_open ? '<span class="dr-badge dr-badge-title-open">Title Open</span>' : '<span class="dr-badge dr-badge-title-not">Title Not Open</span>'}${st.in_escrow_effective || st.in_escrow ? '<span class="dr-badge dr-badge-escrow">In Escrow</span>' : ''}`;
}

function coeBadges(coe) {
  return coe.warning ? '<span class="dr-badge dr-badge-warn">&#9888; 5-Day Pre-Seller-COE Warning</span>' : '';
}

const daysLabel = (n) => (n == null ? '' : n < 0 ? `${Math.abs(n)}d ago` : n === 0 ? 'today' : `${n}d`);
function coeCell(coe) {
  const line = (label, date, days) => `<span class="dr-coe-line"><span class="dr-coe-k">${label}</span> ${date ? `${E(U.fmtShort(date))} <span class="dr-coe-d">(${E(daysLabel(days))})</span>` : '&mdash;'}</span>`;
  return `${line('JV/Buyer', coe.buyerDate, coe.buyerDays)}${line('Seller', coe.sellerDate, coe.sellerDays)}${coe.warning ? '<span class="dr-badge dr-badge-warn dr-badge-xs">&#9888; 5-Day</span>' : ''}`;
}
function outreachCell(r) {
  return `<span class="dr-out-line"><strong>${num(r.texts_sent)}</strong> texts &middot; <strong>${num(r.ping_ping_calls_total)}</strong> calls</span>
    <span class="dr-out-line dr-muted">IL ${num(r.investorlift_views)} views &middot; ${num(r.investorlift_inquiries)} inq &middot; ${num(r.investorlift_offers)} offer${Number(r.investorlift_offers) === 1 ? '' : 's'}</span>`;
}

function dealCard(deal, { unread, team, coe }) {
  return `<a class="dr-deal-card${coe.warning ? ' dr-row-alert' : ''}" href="/deal-room/${E(deal.slug)}">
    <div class="dr-deal-card-top"><h3>${E(deal.property_address)}</h3>${unread ? `<span class="dr-unread" aria-label="${unread} unread">${unread}</span>` : ''}</div>
    <p class="dr-muted">${E(deal.city_state || '')}</p>
    <div class="dr-badges">${badge(deal)}${deal.stage ? `<span class="dr-badge dr-badge-muted">${E(deal.stage)}</span>` : ''}${statusBadges(deal)}${coeBadges(coe)}</div>
    ${team ? `<p class="dr-small dr-muted">${E(deal.partner_name || deal.partner_email)}${deal.assigned_dispo_rep_name ? ' &middot; DSM: ' + E(deal.assigned_dispo_rep_name) : ' &middot; DSM: unassigned'}</p>
      <p class="dr-small dr-card-coe">${coeCell(coe)}</p><p class="dr-small dr-card-out">${outreachCell(deal)}</p>` : `<p class="dr-small dr-muted">${deal.seller_coe_date ? 'Seller COE ' + E(U.fmtDate(deal.seller_coe_date)) : 'Seller COE not set'}</p>`}
  </a>`;
}

function viewTabs(base, view, activeCount, archivedCount) {
  const tab = (v, label, n, href) => `<a class="dr-tab${view === v ? ' is-active' : ''}" href="${href}"${view === v ? ' aria-current="page"' : ''}>${label} (${n})</a>`;
  return `<nav class="dr-tabs" aria-label="Deal list view">${tab('active', 'Active Deals', activeCount, base)}${tab('archived', 'Closed / Archived', archivedCount, base + '?view=archived')}</nav>`;
}

function partnerList({ user, rows, unread, coeFn, view = 'active', archivedCount = 0, activeCount = rows.length }) {
  return layout({
    title: 'Your Deals', user, wide: true,
    body: `<section class="dr-wrap"><span class="section-label">Your Deal Rooms</span>
    <h1 class="dr-h1">Your <span class="text-gold">Deals</span></h1>
    ${archivedCount || view === 'archived' ? viewTabs('/deal-room', view, activeCount, archivedCount) : ''}
    ${rows.length ? `<div class="dr-grid-cards">${rows.map((d) => dealCard(d, { unread: unread[d.id], coe: coeFn(d) })).join('')}</div>`
      : (view === 'archived' ? '<p class="dr-muted">No closed deals yet.</p>' : (archivedCount ? '<p class="dr-muted">No active deals right now. Your closed deals are under Closed / Archived.</p>' : emptyDeals(user)))}</section>`,
  });
}

function summaryStrip(sum, base) {
  const t = (key, label, href, cls = '') => `<a class="dr-sum ${cls}" href="${href}"><span class="dr-sum-value" data-counter="${key}">${num(sum[key])}</span><span class="dr-sum-label">${label}</span></a>`;
  return `<section class="dr-card dr-card-gold dr-master-strip" id="dr-summary" aria-label="My Live Deal Board">
    <div class="dr-strip-head"><h2 class="dr-h2 dr-h2-flush">My Live Deal Board</h2><span class="dr-live"><span class="dr-live-dot" aria-hidden="true"></span>Live &middot; <span data-counter="total">${num(sum.total)}</span> deals</span></div>
    <div class="dr-sum-grid">
      ${t('cash', 'Cash', base + '?exit_type=cash')}${t('novation', 'Novations', base + '?exit_type=novation')}
      ${t('creative', 'Creative', base + '?exit_type=creative')}${t('wholetail', 'Wholetails', base + '?exit_type=wholetail')}
      ${t('in_escrow', 'In Escrow', base + '?status=escrow', 'dr-sum-escrow')}${t('title_not_open', 'Title Not Open', base + '?title=not_open', 'dr-sum-title')}
      ${t('coe_alerts', '5-Day COE Alerts', base + '?alert=coe', 'dr-sum-alert')}
    </div></section>`;
}

function masterRow(r, coe) {
  return `<tr class="${coe.warning ? 'dr-row-alert' : ''}">
    <td data-label="Property"><a class="dr-prop" href="/deal-room/${E(r.slug)}">${E(r.property_address)}</a><span class="dr-small dr-muted dr-block">${E(r.city_state || '')}</span></td>
    <td>${badge(r)}</td>
    <td>${E(r.stage || '—')}</td>
    <td>${r.assigned_dispo_rep_name ? E(r.assigned_dispo_rep_name) : '<span class="dr-muted">Unassigned</span>'}</td>
    <td><div class="dr-badges dr-badges-tight">${statusBadges(r)}</div></td>
    <td class="dr-td-coe">${coeCell(coe)}</td>
    <td class="dr-td-out">${outreachCell(r)}</td>
    <td><a class="btn btn-outline btn-sm" href="/deal-room/${E(r.slug)}">Open</a></td>
  </tr>`;
}

function teamDashboard({ user, rows, all, view = 'active', archivedCount = 0, summary, stages, reps = [], filters, unread, coeFn }) {
  const admin = user.tier === 'admin';
  const filtered = !!(filters.q || filters.stage || filters.exit_type || filters.rep || filters.status || filters.title || filters.alert);
  const opt = (v, cur, label) => `<option value="${E(v)}"${v === cur ? ' selected' : ''}>${E(label || v)}</option>`;
  const chips = [filters.title === 'not_open' ? 'Title Not Open' : '', filters.alert === 'coe' ? '5-Day COE Alerts' : ''].filter(Boolean);
  return layout({
    title: admin ? 'Deal Board' : 'My Deal Board', user, wide: true,
    body: `<section class="dr-wrap"><span class="section-label">${admin ? 'Admin Dashboard' : 'My Assigned Deals'}</span>
    <h1 class="dr-h1">${admin ? 'Company' : 'My'} <span class="text-gold">Deal Board</span> <span class="dr-count">${rows.length}${filtered ? ' of ' + all.length : ''}</span></h1>
    ${summaryStrip(summary, '/deal-room')}
    ${viewTabs('/deal-room', view, summary.total, archivedCount)}
    <form method="get" action="/deal-room" class="dr-filters dr-filters-master">
      <input class="dr-input" type="search" name="q" value="${E(filters.q || '')}" placeholder="Search address or partner" maxlength="100" aria-label="Search">
      <select class="dr-input" name="exit_type" aria-label="Exit type"><option value="">All exit types</option>${opt('cash', filters.exit_type, 'Cash')}${opt('novation', filters.exit_type, 'Novations')}${opt('creative', filters.exit_type, 'Creative')}${opt('wholetail', filters.exit_type, 'Wholetails')}</select>
      <select class="dr-input" name="status" aria-label="Status"><option value="">All statuses</option>${opt('working', filters.status, 'Working / Pre-Title')}${opt('escrow', filters.status, 'In Escrow')}</select>
      <select class="dr-input" name="stage" aria-label="Stage"><option value="">All stages</option>${stages.map((s) => opt(s, filters.stage)).join('')}</select>
      ${admin ? `<select class="dr-input" name="rep" aria-label="Assigned DSM"><option value="">All DSMs</option>${reps.map((n) => opt(n, filters.rep)).join('')}</select>` : ''}
      ${view === 'archived' ? '<input type="hidden" name="view" value="archived">' : ''}${filters.title ? `<input type="hidden" name="title" value="${E(filters.title)}">` : ''}${filters.alert ? `<input type="hidden" name="alert" value="${E(filters.alert)}">` : ''}
      <button class="btn btn-primary btn-sm" type="submit">Filter</button>
      ${filtered ? `<a class="btn btn-outline btn-sm" href="/deal-room${view === 'archived' ? '?view=archived' : ''}">Clear</a>` : ''}
    </form>
    ${chips.length ? `<p class="dr-small dr-muted">Also filtering: ${chips.map((c) => `<span class="dr-badge dr-badge-gold">${E(c)}</span>`).join(' ')}</p>` : ''}
    ${rows.length ? `<div class="dr-table-wrap"><table class="dr-master-table">
      <thead><tr><th>Property</th><th>Exit</th><th>Stage</th><th>DSM</th><th>Title / Status</th><th>Dual COE</th><th>Outreach</th><th><span class="dr-sr">Open</span></th></tr></thead>
      <tbody>${rows.map((d) => masterRow(d, coeFn(d))).join('')}</tbody></table></div>
    <div class="dr-master-cards"><div class="dr-grid-cards">${rows.map((d) => dealCard(d, { unread: unread[d.id], team: true, coe: coeFn(d) })).join('')}</div></div>`
    : (filtered ? '<p class="dr-muted">No deals match.</p>' : (view === 'archived' ? '<p class="dr-muted">No closed deals yet.</p>' : emptyDeals(user)))}</section>`,
  });
}

/* ---------- deal room panels ---------- */
function tile(label, value, sub, cls = '') {
  return `<div class="dr-tile ${cls}"><span class="dr-tile-label">${E(label)}</span><span class="dr-tile-value">${value}</span>${sub ? `<span class="dr-tile-sub">${sub}</span>` : ''}</div>`;
}

function stageBar(deal, coe, status) {
  const coeCard = (label, date, days) => `<div class="dr-coe"><span class="dr-tile-label">${label}</span>
    <span class="dr-coe-date">${date ? E(U.fmtDate(date)) : 'Not set'}</span>
    <span class="dr-coe-days">${days == null ? '' : days < 0 ? `${Math.abs(days)} day${Math.abs(days) === 1 ? '' : 's'} ago` : days === 0 ? 'Today' : `${days} day${days === 1 ? '' : 's'} left`}</span></div>`;
  return `<section class="dr-card dr-card-gold dr-stagebar" aria-label="Deal status">
    <div class="dr-stagebar-top">
      <div><h1 class="dr-h1 dr-h1-sm">${E(deal.property_address)}</h1><p class="dr-muted">${E(deal.city_state || '')}</p></div>
      <div class="dr-badges">${badge(deal)}<span class="dr-badge dr-badge-muted">Stage: ${E(deal.stage || 'Not set')}</span>${statusBadges(status)}${coe.warning ? '<span class="dr-badge dr-badge-warn" role="alert">&#9888; 5-Day Pre-Seller-COE Warning</span>' : ''}</div>
    </div>
    <div class="dr-coe-row">
      ${coeCard('JV / Buyer COE', coe.buyerDate, coe.buyerDays)}
      ${coeCard('Seller COE', coe.sellerDate, coe.sellerDays)}
    </div>
    <p class="dr-small dr-muted">Dual COE: the JV/Buyer COE is scheduled 3&ndash;5 days before the Seller COE.${coe.ruleBroken ? ` <strong class="dr-warn-text">Heads up: these dates are ${coe.gap} day${Math.abs(coe.gap) === 1 ? '' : 's'} apart, outside the 3&ndash;5 day rule.</strong>` : ''}</p>
  </section>`;
}

function reportCard(r, title, { team, admin }) {
  const rep = r.assigned_dispo_rep_name ? `Assigned DSM: ${E(r.assigned_dispo_rep_name)}` : '';
  return `<article class="dr-day${r.published_to_jv ? '' : ' dr-day-draft'}">
    <header><h4>${E(title)}</h4><span class="dr-small dr-muted">${E(U.fmtDate(r.report_date))}</span></header>
    ${team && !r.published_to_jv ? '<p class="dr-draft-flag">Draft &middot; Not visible to JV partner</p>' : ''}
    <dl class="dr-day-stats">
      <div><dt>Texts Sent</dt><dd>${num(r.texts_sent)}</dd></div>
      <div><dt>IL Blasts</dt><dd>${num(r.investorlift_blasts)}</dd></div>
      <div><dt>IL Views</dt><dd>${num(r.investorlift_views)}</dd></div>
      <div><dt>IL Inquiries</dt><dd>${num(r.investorlift_inquiries)}</dd></div>
      <div><dt>IL Offers</dt><dd>${num(r.investorlift_offers)}</dd></div>
      <div><dt>Paula Calls</dt><dd>${num(r.ping_ping_calls_wavv + r.ping_ping_calls_crm)}<small>WAVV ${num(r.ping_ping_calls_wavv)} &middot; CRM ${num(r.ping_ping_calls_crm)}</small></dd></div>
      <div><dt>DSM Calls</dt><dd>${num(r.assigned_dispo_rep_calls)}<small>${rep || 'Not assigned yet'}</small></dd></div>
    </dl>
    ${r.buyer_feedback_summary ? `<p><strong>Buyer Feedback:</strong> ${E(r.buyer_feedback_summary)}</p>` : ''}
    ${r.next_steps ? `<p><strong>Next Steps:</strong> ${E(r.next_steps)}</p>` : ''}
    ${admin ? `<form method="post" action="/deal-room/${E(r.deal_slug)}/reports/${E(r.id)}/${r.published_to_jv ? 'unpublish' : 'publish'}" class="dr-inline-form">
      <button class="btn ${r.published_to_jv ? 'btn-outline' : 'btn-primary'} btn-sm" type="submit">${r.published_to_jv ? 'Unpublish' : 'Publish to JV Partner'}</button></form>` : ''}
  </article>`;
}

function outreachPanel({ deal, stats, reports, team, admin, todayStr }) {
  const total = stats.ping_ping_calls_total;
  const dsm = stats.assigned_dispo_rep_name || deal.assigned_dispo_rep_name;
  const rep = dsm ? `Assigned DSM: ${E(dsm)}` : 'Not assigned yet';
  const byDay = {}; reports.filter((r) => r.day_number).forEach((r) => { byDay[r.day_number] = { ...r, deal_slug: deal.slug, assigned_dispo_rep_name: r.assigned_dispo_rep_name || dsm || null }; });
  const age = U.daysBetween((deal.created_at || '').slice(0, 10), todayStr);
  const maxDay = Math.max(0, ...Object.keys(byDay).map(Number));
  const cards = [1, 2, 3].map((n) => {
    if (byDay[n]) return reportCard(byDay[n], `Day ${n}`, { team, admin });
    const passed = (age != null && age >= n) || maxDay > n;
    return `<article class="dr-day dr-day-empty"><header><h4>Day ${n}</h4></header><p class="dr-muted">${passed ? 'Pending' : `Day ${n} report coming at end of day`}</p></article>`;
  });
  const ongoing = reports.filter((r) => !r.day_number).map((r) => ({ ...r, deal_slug: deal.slug }));
  return `<section class="dr-panel" id="outreach" aria-labelledby="p1h">
    <h2 id="p1h" class="dr-h2">Live Buyer Outreach</h2>
    <div class="dr-tiles">
      ${tile('Texts Sent', num(stats.texts_sent), 'GHL CRM buyer SMS', 'dr-tile-big')}
      ${tile('Paula Calls', num(total), `WAVV ${num(stats.ping_ping_calls_wavv)} &middot; CRM ${num(stats.ping_ping_calls_crm)}`, 'dr-tile-big dr-tile-gold')}
      ${tile('Assigned DSM Calls', num(stats.assigned_dispo_rep_calls), rep, 'dr-tile-big')}
    </div>
    <div class="dr-il">
      <h3 class="dr-h3">InvestorLift</h3>
      <div class="dr-il-grid">
        ${tile('Blasts', num(stats.investorlift_blasts))}${tile('Views', num(stats.investorlift_views))}
        ${tile('Inquiries', num(stats.investorlift_inquiries))}${tile('Offers', num(stats.investorlift_offers))}
      </div>
    </div>
    <div class="dr-tiles dr-tiles-sm">${tile('Showings', num(stats.showings_scheduled))}${tile('Offers Received', num(stats.offers_received))}</div>
    ${stats.latest_feedback_summary ? `<div class="dr-note"><span class="dr-tile-label">Latest Dispo Note</span><p>${E(stats.latest_feedback_summary)}</p></div>` : ''}
    <p class="dr-small dr-muted">Last updated ${E(U.fmtEastern(stats.updated_at))}</p>
    <h3 class="dr-h3">First 72 Hours &middot; EOD Report Timeline</h3>
    <div class="dr-days">${cards.join('')}</div>
    ${ongoing.length ? `<h3 class="dr-h3">Ongoing EOD Updates</h3><div class="dr-days dr-days-ongoing">${ongoing.map((r) => reportCard(r, 'EOD Update', { team, admin })).join('')}</div>` : ''}
  </section>`;
}

function milestoneEditor(deal, m) {
  return `<details class="dr-ms-edit"><summary>Update status / notes</summary>
    <form method="post" action="/deal-room/${E(deal.slug)}/milestones/${E(m.key)}" class="dr-form dr-ms-form">
      <label class="dr-label" for="ms-s-${E(m.key)}">Status</label>
      <select class="dr-input" id="ms-s-${E(m.key)}" name="status">${['pending', 'in_progress', 'complete', 'blocked'].map((st) => `<option value="${st}"${st === m.status ? ' selected' : ''}>${E(STATUS_LABEL[st])}</option>`).join('')}</select>
      <label class="dr-label" for="ms-n-${E(m.key)}">Notes</label>
      <input class="dr-input" id="ms-n-${E(m.key)}" name="notes" type="text" maxlength="1000" value="${E(m.notes || '')}" placeholder="Visible to the JV partner">
      <button class="btn btn-primary btn-sm" type="submit">Save</button>
    </form></details>`;
}

function dsmContact(deal, dsmName, config) {
  const phone = String(deal.dsm_crm_phone || '').trim() || config.dsmDefaultPhone;
  const digits = phone.replace(/[^0-9+]/g, '');
  return `<p><strong>Dispo Success Manager:</strong> ${dsmName ? E(dsmName) : 'Not assigned yet'}</p>
      <p><strong>DSM CRM Phone:</strong> <a href="tel:${E(digits)}">${E(phone)}</a> &middot; <a href="mailto:${E(config.jvSupportEmail)}">${E(config.jvSupportEmail)}</a></p>`;
}

function tcPanel({ deal, milestones, config, admin, dsmName }) {
  const done = milestones.filter((m) => m.status === 'complete').length;
  return `<section class="dr-panel" id="tc" aria-labelledby="p2h">
    <h2 id="p2h" class="dr-h2">TC &amp; Escrow Tracker</h2>
    <p class="dr-progress-text">${done} of ${milestones.length} complete</p>
    <progress class="dr-progress" max="${milestones.length}" value="${done}">${done} of ${milestones.length}</progress>
    <ol class="dr-checklist">${milestones.map((m) => `<li class="dr-ms dr-ms-${E(m.status)}">
      <div class="dr-ms-head"><span class="dr-ms-label">${E(m.label)}</span><span class="dr-pill dr-pill-${E(m.status)}">${E(STATUS_LABEL[m.status])}</span></div>
      ${m.notes ? `<p class="dr-ms-notes">${E(m.notes)}</p>` : ''}
      ${m.status !== 'pending' || m.notes ? `<p class="dr-small dr-muted">Updated ${E(U.fmtEastern(m.updated_at))}</p>` : ''}
      ${admin ? milestoneEditor(deal, m) : ''}</li>`).join('')}</ol>
    <div class="dr-contacts"><h3 class="dr-h3">Contacts</h3>
      ${dsmContact(deal, dsmName, config)}
      <p><strong>Esther, Transaction Coordination:</strong> <a href="tel:+14722460400">472-246-0400</a></p>
</div>
  </section>`;
}

function messageHtml(m, { team }) {
  const internal = m.visibility === 'internal_only';
  return `<li class="dr-msg dr-msg-${E(m.sender_role)}${internal ? ' dr-msg-internal' : ''}" data-id="${E(m.id)}" data-created="${E(m.created_at)}">
    <div class="dr-msg-meta"><strong>${E(m.sender_name || ROLE_LABELS[m.sender_role])}</strong><span class="dr-role">${E(ROLE_LABELS[m.sender_role])}</span>
      <time datetime="${E(m.created_at)}">${E(U.fmtEastern(m.created_at))}</time></div>
    ${internal && team ? '<p class="dr-internal-flag">Internal note &middot; not visible to JV partner</p>' : ''}
    <p class="dr-msg-body">${E(m.body)}</p>
    ${m.attachment_url ? `<a class="dr-attach" href="${E(m.attachment_url)}" target="_blank" rel="noopener noreferrer">&#128206; Attachment</a>` : ''}
  </li>`;
}

/** Team-only reminder shown above Private Deal Chat. Never rendered for JV partners. */
function teamReminder() {
  return `<aside class="dr-team-reminder" id="team-reminder" aria-labelledby="team-reminder-h">
    <h3 class="dr-team-reminder-title" id="team-reminder-h">Team Communication Quick Reminder</h3>
    <h4 class="dr-team-reminder-sub">Slack</h4>
    <ul>
      <li>Post normally in <code>#deal-&lt;address&gt;</code>: internal team note only (hidden from JV partner; copies here as a gold Internal Note).</li>
      <li>Start with <code>!jv</code>: replies directly to the JV partner in Deal Room.</li>
    </ul>
    <h4 class="dr-team-reminder-sub">Deal Room</h4>
    <ul>
      <li>Internal note checked: stays inside Deal Room only (does not go to Slack).</li>
      <li>Internal note unchecked: posts directly to the JV partner and emails them.</li>
    </ul>
  </aside>`;
}

function chatPanel({ deal, messages, team }) {
  return `<section class="dr-panel" id="chat" aria-labelledby="p3h" data-deal="${E(deal.slug)}">
    <h2 id="p3h" class="dr-h2">Private Deal Chat</h2>
    <ul class="dr-feed" id="dr-feed" aria-live="polite">${messages.map((m) => messageHtml(m, { team })).join('') || '<li class="dr-empty">No messages yet. Say hello!</li>'}</ul>
    <form method="post" action="/deal-room/${E(deal.slug)}/messages" class="dr-form dr-chat-form" id="dr-chat-form">
      <label for="dr-body" class="dr-label">Message</label>
      <textarea class="dr-input" id="dr-body" name="body" rows="3" maxlength="4000" required placeholder="Write a message..."></textarea>
      <label for="dr-attach" class="dr-label">Attachment link (optional)</label>
      <input class="dr-input" id="dr-attach" name="attachment_url" type="url" maxlength="2000" placeholder="https://drive.google.com/...">
      ${team ? '<label class="dr-check"><input type="checkbox" name="internal" value="1"> Internal note (not visible to JV partner)</label>' : ''}
      <p class="dr-alert dr-hidden" id="dr-chat-error" role="alert"></p>
      <button class="btn btn-primary btn-block" type="submit">Send</button>
    </form>
  </section>`;
}

function linksPanel({ deal, config }) {
  const p4Title = deal.exit_type === 'novation' ? 'How to JV a Novation' : 'JV Partner Guide & Resources';
  return `<section class="dr-panel" id="links" aria-labelledby="p4h">
    <h2 id="p4h" class="dr-h2">${E(p4Title)}</h2>
    <ul class="dr-links">
      <li><a class="btn btn-outline btn-block" href="/how-to-jv-a-novation">How to JV a Novation (Online Playbook)</a></li>
      <li><a class="btn btn-outline btn-block" href="${E(config.partnerGuidePdf)}" target="_blank" rel="noopener">JV Partner Guide (PDF)</a></li>
      <li><a class="btn btn-primary btn-block" href="${E(config.coachingUrl)}" target="_blank" rel="noopener noreferrer">LIVE COACHING ROOM</a></li>
      ${deal.drive_folder_url ? `<li><a class="btn btn-primary btn-block" href="${E(deal.drive_folder_url)}" target="_blank" rel="noopener noreferrer">Property Google Drive Folder</a></li>` : ''}
    </ul></section>`;
}

function dealPage({ user, deal, partner, coe, status, stats, reports, milestones, messages, config, todayStr }) {
  const team = user.kind === 'team';
  const admin = user.tier === 'admin';
  return layout({
    title: deal.property_address, user, wide: true,
    body: `<div class="dr-wrap">
    <p class="dr-back"><a href="/deal-room">&larr; ${team ? 'All deals' : 'My deals'}</a>${team ? ` &middot; <span class="dr-muted">JV partner: ${E(partner.name || partner.email)} (${E(partner.email)})</span>` : ''}</p>
    ${stageBar(deal, coe, status)}
    <div class="dr-grid">
      <div class="dr-col dr-col-a">${outreachPanel({ deal, stats, reports, team, admin, todayStr })}${tcPanel({ deal, milestones, config, admin, dsmName: deal.assigned_dispo_rep_name || (stats && stats.assigned_dispo_rep_name) || '' })}</div>
      <div class="dr-col dr-col-b">${team ? teamReminder() : ''}${chatPanel({ deal, messages, team })}${linksPanel({ deal, config })}</div>
    </div>${trainingSection()}</div>`,
  });
}

function notFoundPage(user) {
  return layout({ title: 'Not found', user, body: '<section class="dr-narrow"><div class="dr-card"><h1 class="dr-h1">Not found</h1><p class="dr-muted">We could not find that page. <a href="/deal-room">Back to the Deal Room</a>.</p></div></section>' });
}

module.exports = { THEME_SCRIPT_HASH, layout, loginPage, verifyConfirmPage, partnerList, teamDashboard, dealPage, messageHtml, notFoundPage, ROLE_LABELS };

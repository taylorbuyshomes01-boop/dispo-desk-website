(() => {
  'use strict';
  const panel = document.getElementById('arv-panel');
  if (!panel) return;

  const propsEl = document.getElementById('arv-props');
  const resultsEl = document.getElementById('arv-results');
  const valuesEl = document.getElementById('arv-values');
  const statusEl = document.getElementById('arv-status');
  const marketNote = document.getElementById('arv-market-note');
  const MAX_COMPS = 6;
  const MIN_COMPS = 2;
  let compCount = 3;
  let lastArv = 0;
  let lastSummary = [];
  let dedEdited = false;
  const indSelect = document.getElementById('arv-industrial');
  const indPct = document.getElementById('arv-industrial-pct');
  const indHelp = document.getElementById('arv-industrial-help');
  const indWarn = document.getElementById('arv-contam-warning');

  const money = (n) => `${n < 0 ? '-' : ''}$${Math.round(Math.abs(n)).toLocaleString('en-US')}`;
  const signed = (n) => (Math.round(n) === 0 ? '$0' : `${n > 0 ? '+' : '-'}$${Math.round(Math.abs(n)).toLocaleString('en-US')}`);
  const lerp = (lo, hi, t) => lo + (hi - lo) * t;

  const fields = [
    ['label', 'Address / label', 'text', null],
    ['price', 'Sale price', 'money', 'comp'],
    ['sqft', 'Living sq ft', 'number'],
    ['beds', 'Bedrooms', 'number'],
    ['baths', 'Full baths', 'number'],
    ['halfBaths', 'Half baths', 'number'],
    ['garage', 'Garage', 'yn'],
    ['carport', 'Carport', 'yn'],
    ['pool', 'Pool', 'yn'],
    ['road', 'Major road', 'road'],
    ['basement', 'Finished basement sq ft', 'number'],
    ['guest', 'Guest house / det. garage sq ft', 'number'],
    ['adu', 'ADU built on own parcel ($ value)', 'money'],
    ['year', 'Year built', 'number'],
    ['lot', 'Lot sq ft', 'number'],
    ['days', 'Days since sold', 'number', 'comp'],
    ['distance', 'Distance (miles)', 'decimal', 'comp']
  ];

  function fieldHtml(role, idx, [key, label, type, only]) {
    if (only && only !== role) return '';
    if (key === 'label' && role === 'subject') label = 'Subject address / label';
    const id = `arv-${role}-${idx}-${key}`;
    let control;
    if (type === 'yn') {
      control = `<select id="${id}" data-f="${key}"><option value="0">No</option><option value="1">Yes</option></select>`;
    } else if (type === 'road') {
      control = `<select id="${id}" data-f="${key}"><option value="none">None</option><option value="backs">Backs it</option><option value="sides">Sides it</option><option value="fronts">Fronts it</option></select>`;
    } else if (type === 'text') {
      control = `<input id="${id}" data-f="${key}" type="text" autocomplete="off">`;
    } else if (type === 'money') {
      control = `<div class="calc-input-with-prefix"><span>$</span><input id="${id}" data-f="${key}" type="number" min="0" step="any" inputmode="decimal" placeholder="0"></div>`;
    } else {
      control = `<input id="${id}" data-f="${key}" type="number" min="0" step="${type === 'decimal' ? 'any' : '1'}" inputmode="decimal" placeholder="0">`;
    }
    return `<div class="calc-field${key === 'label' ? ' arv-wide' : ''}"><label for="${id}">${label}</label>${control}</div>`;
  }

  function cardHtml(role, idx) {
    const title = role === 'subject' ? 'Subject property' : `Comp ${idx}`;
    const head = role === 'subject'
      ? `<h3>${title}</h3>`
      : `<h3>${title}</h3><label class="arv-check arv-include"><input type="checkbox" data-f="include" checked> Include</label>`;
    return `<article class="arv-card${role === 'subject' ? ' is-subject' : ''}" data-role="${role}" data-idx="${idx}">
      <div class="arv-card-head">${head}</div>
      <div class="arv-card-grid">${fields.map((f) => fieldHtml(role, idx, f)).join('')}</div>
    </article>`;
  }

  function buildCards() {
    const keep = snapshot();
    let html = cardHtml('subject', 0);
    for (let i = 1; i <= compCount; i += 1) html += cardHtml('comp', i);
    propsEl.innerHTML = html;
    restore(keep);
    document.getElementById('arv-add-comp').disabled = compCount >= MAX_COMPS;
  }

  function snapshot() {
    const out = {};
    propsEl.querySelectorAll('[data-f]').forEach((el) => {
      const card = el.closest('.arv-card');
      out[`${card.dataset.role}-${card.dataset.idx}-${el.dataset.f}`] = el.type === 'checkbox' ? el.checked : el.value;
    });
    return out;
  }

  function restore(values) {
    propsEl.querySelectorAll('[data-f]').forEach((el) => {
      const card = el.closest('.arv-card');
      const k = `${card.dataset.role}-${card.dataset.idx}-${el.dataset.f}`;
      if (!(k in values)) return;
      if (el.type === 'checkbox') el.checked = values[k];
      else el.value = values[k];
    });
  }

  function readCard(card) {
    const get = (k) => card.querySelector(`[data-f="${k}"]`);
    const num = (k) => {
      const el = get(k);
      const v = el ? Number(el.value) : 0;
      return Number.isFinite(v) && v > 0 ? v : 0;
    };
    const incl = get('include');
    return {
      label: get('label').value.trim(),
      include: incl ? incl.checked : true,
      price: num('price'), sqft: num('sqft'), beds: num('beds'), baths: num('baths'), halfBaths: num('halfBaths'),
      garage: Number(get('garage').value), carport: Number(get('carport').value), pool: Number(get('pool').value),
      road: get('road').value, basement: num('basement'), guest: num('guest'), adu: num('adu'),
      year: num('year'), lot: num('lot'), days: num('days'), distance: num('distance')
    };
  }

  function settings() {
    const v = (id) => document.getElementById(id);
    return {
      market: v('arv-market').value,
      t: Number(v('arv-range').value),
      direction: Number(v('arv-direction').value),
      extreme: v('arv-climate').value === 'extreme',
      highest: Number(v('arv-highest').value) || 0,
      stale: v('arv-stale').checked,
      actives: v('arv-actives').checked,
      ppsfHaircut: v('arv-ppsf').checked
    };
  }

  // Cheat-sheet values for the chosen price tier and range position t (0 = low, 1 = high).
  function rates(tier, t, extreme) {
    const pct = tier !== 'low';
    return {
      bed: lerp(10000, 25000, t),
      bath: 10000,
      half: 5000,
      garage: extreme ? lerp(10000, 25000, t) : 10000,
      carport: tier === 'low' ? 5000 : 10000,
      pool: tier === 'high' ? lerp(25000, 100000, t) : lerp(10000, 25000, t),
      pct,
      backs: pct ? lerp(0.10, 0.15, t) : lerp(10000, 20000, t),
      sides: pct ? lerp(0.15, 0.20, t) : lerp(15000, 25000, t),
      fronts: pct ? lerp(0.20, 0.30, t) : lerp(20000, 40000, t),
      market: lerp(10000, 25000, t),
      stale: lerp(0.10, 0.20, t),
      ppsf: lerp(10, 20, t)
    };
  }

  function tierFor(price) {
    if (price >= 1000000) return 'high';
    if (price >= 500000) return 'mid';
    return 'low';
  }

  // Railroad / industrial location. Commercial tiers reuse the road values above (midpoint = light, high end = heavy).
  const railOptions = {
    none: { lo: 0, hi: 0, def: 0 },
    trk750: { lo: 5, hi: 7, def: 6 },
    trkAcross: { lo: 10, hi: 15, def: 12.5 },
    trkBacks: { lo: 15, hi: 20, def: 17.5 },
    trkHorn: { lo: 15, hi: 20, def: 20 },
    trkAband: { lo: 0, hi: 2, def: 0 },
    lightBacks: { tier: 'backs', pick: 'mid' },
    lightSides: { tier: 'sides', pick: 'mid' },
    lightFronts: { tier: 'fronts', pick: 'mid' },
    heavyBacks: { tier: 'backs', pick: 'high' },
    heavySides: { tier: 'sides', pick: 'high' },
    heavyFronts: { tier: 'fronts', pick: 'high' },
    contam: { lo: 15, hi: null, def: 15 }
  };

  // Returns the suggested range and default (in %) for the picked option at this ARV.
  function railSuggestion(key, arv) {
    const o = railOptions[key];
    if (!o.tier) return { lo: o.lo, hi: o.hi, def: o.def, text: o.hi === null ? `${o.lo}% or more` : `${o.lo}–${o.hi}%` };
    const tierName = tierFor(arv);
    const lo = rates(tierName, 0, false)[o.tier];
    const mid = rates(tierName, 0.5, false)[o.tier];
    const hi = rates(tierName, 1, false)[o.tier];
    const pick = o.pick === 'high' ? hi : mid;
    const orMore = o.pick === 'high' ? ' (high end; more if paired sales support it)' : ' (midpoint)';
    if (tierName === 'low') {
      if (!arv) return { lo: 0, hi: 0, def: 0, text: `${money(lo)}–${money(hi)}${orMore}. Enter comps to convert this to a % of ARV` };
      return { lo: lo / arv * 100, hi: hi / arv * 100, def: pick / arv * 100, text: `${money(lo)}–${money(hi)} (${(lo / arv * 100).toFixed(1)}%–${(hi / arv * 100).toFixed(1)}% of this ARV)${orMore}` };
    }
    return { lo: lo * 100, hi: hi * 100, def: pick * 100, text: `${(lo * 100).toFixed(0)}%–${(hi * 100).toFixed(0)}%${orMore}` };
  }

  const roundPct = (n) => Math.round(n * 10) / 10;

  // Keeps the helper text, default %, warning and disabled state in step with the dropdown and the current ARV.
  function syncIndustrial(arv) {
    const key = indSelect.value;
    const none = key === 'none';
    indPct.disabled = none;
    indWarn.hidden = key !== 'contam';
    if (none) {
      indPct.value = '0';
      dedEdited = false;
      indHelp.textContent = 'Pick a location to see the suggested range.';
      return { key, pct: 0, amount: 0 };
    }
    const sug = railSuggestion(key, arv);
    if (!dedEdited) indPct.value = String(Math.round(sug.def * 100) / 100);
    indHelp.textContent = `Suggested range: ${sug.text}. Use only when your comps don't share the same issue.`;
    const pct = Math.min(100, Math.max(0, Number(indPct.value) || 0));
    return { key, pct, amount: arv * pct / 100 };
  }

  function adjust(comp, subj, r, s) {
    const rows = {};
    rows.market = s.direction * r.market;
    rows.beds = (subj.beds - comp.beds) * r.bed;
    rows.baths = (subj.baths - comp.baths) * r.bath + (subj.halfBaths - comp.halfBaths) * r.half;
    rows.garage = (subj.garage - comp.garage) * r.garage;
    rows.carport = (subj.carport - comp.carport) * r.carport;
    rows.pool = (subj.pool - comp.pool) * r.pool;
    const pen = (road) => (road === 'none' ? 0 : (r.pct ? r[road] * comp.price : r[road]));
    rows.traffic = pen(comp.road) - pen(subj.road);
    const ppsf = comp.sqft > 0 ? comp.price / comp.sqft : 0;
    rows.space = 0.5 * ppsf * ((subj.basement - comp.basement) + (subj.guest - comp.guest)) + (subj.adu - comp.adu);
    const limit = s.market === 'buyer' ? 90 : 180;
    const isStale = s.market !== 'seller' && comp.days > limit;
    rows.stale = isStale && s.stale ? -r.stale * comp.price : 0;
    const keys = ['beds', 'baths', 'garage', 'carport', 'pool', 'traffic', 'space'];
    const count = keys.filter((k) => Math.round(rows[k]) !== 0).length;
    const total = Object.values(rows).reduce((a, b) => a + b, 0);
    return { rows, total, adjusted: comp.price + total, count, isStale, limit };
  }

  function flags(comp, subj, a, s) {
    const out = [];
    if (a.count > 5) out.push(['bad', `${a.count} feature adjustments: throw this comp out`]);
    if (a.isStale) out.push(['warn', `Sold ${comp.days} days ago (limit ${a.limit} in a ${s.market} market)`]);
    if (subj.sqft && comp.sqft) {
      const d = Math.abs(comp.sqft - subj.sqft);
      if (d > 250) out.push(['warn', `Size off by ${Math.round(d).toLocaleString()} sq ft (keep within 250)`]);
      if (d / subj.sqft > 0.10) out.push(['warn', 'PPSF only valid within ±10% of subject size']);
    }
    if (subj.year && comp.year && Math.abs(comp.year - subj.year) > 10) out.push(['warn', `Built ${Math.abs(comp.year - subj.year)} years apart (keep within 10)`]);
    if (subj.lot && comp.lot && Math.abs(comp.lot - subj.lot) > 2500) out.push(['warn', 'Lot differs by more than 2,500 sq ft']);
    if (comp.distance > 2) out.push(['bad', 'Over 2 miles away']);
    else if (comp.distance > 1) out.push(['warn', 'Over 1 mile: only OK for a more recent sale']);
    return out;
  }

  const rowDefs = [
    ['market', 'Market direction'],
    ['beds', 'Bedrooms'],
    ['baths', 'Bathrooms'],
    ['garage', 'Garage'],
    ['carport', 'Carport'],
    ['pool', 'Pool'],
    ['traffic', 'Major road'],
    ['space', 'Extra space'],
    ['stale', 'Stale-comp haircut']
  ];

  function render() {
    const s = settings();
    marketNote.textContent = {
      buyer: 'Comps ≤ 90 days. Travel distance for recency. Build in buffer for your buyer.',
      neutral: 'Comps ≤ 6 months. Price has to be right. Moderate offers.',
      seller: 'Stay close geographically. Older comps OK while prices rise. No room to lowball.'
    }[s.market];

    const subj = readCard(propsEl.querySelector('.arv-card[data-role="subject"]'));
    const comps = [...propsEl.querySelectorAll('.arv-card[data-role="comp"]')].map((c) => ({ card: c, ...readCard(c) }));
    const usable = comps.filter((c) => c.include && c.price > 0);
    const avgPrice = usable.length ? usable.reduce((a, c) => a + c.price, 0) / usable.length : 0;
    const tier = tierFor(avgPrice);
    const r = rates(tier, s.t, s.extreme);

    renderValues(r, tier, s);

    if (!usable.length) {
      lastArv = 0;
      lastSummary = [];
      syncIndustrial(0);
      resultsEl.innerHTML = '<p class="arv-empty">Enter a sale price on at least one included comp to see the adjusted values and ARV.</p>';
      document.getElementById('arv-use').disabled = true;
      return;
    }

    const calc = usable.map((c) => {
      const a = adjust(c, subj, r, s);
      return { c, a, flags: flags(c, subj, a, s) };
    });
    const clean = calc.filter((x) => x.a.count <= 5);
    const basis = clean.length ? clean : calc;
    let arv = basis.reduce((sum, x) => sum + x.a.adjusted, 0) / basis.length;
    const base = arv;
    const notes = [];
    if (clean.length && clean.length < calc.length) notes.push(`${calc.length - clean.length} comp(s) with more than 5 adjustments were left out of the average.`);
    if (!clean.length) notes.push('Every comp needs more than 5 adjustments. Find better comps before trusting this number.');
    if (s.actives) { arv *= 0.95; notes.push('Actives sitting 90+ days: ARV reduced 5%.'); }
    if (s.ppsfHaircut) {
      if (subj.sqft) { arv -= r.ppsf * subj.sqft; notes.push(`PPSF safety haircut: ${money(r.ppsf)} × ${subj.sqft.toLocaleString()} sq ft = ${money(r.ppsf * subj.sqft)} off.`); }
      else notes.push('Enter the subject’s living sq ft to apply the PPSF safety haircut.');
    }
    const ded = syncIndustrial(arv);
    if (ded.amount > 0) {
      arv -= ded.amount;
      notes.push(`Railroad / industrial deduction applied: ${money(-ded.amount)} (-${roundPct(ded.pct)}%).`);
    }
    if (s.highest) {
      const cap = s.highest * 1.1;
      if (arv > cap) { arv = cap; notes.push(`Capped at highest sale + 10% (${money(cap)}).`); }
    }
    if (calc.length < 3) notes.push('Use at least 3 comps for a reliable ARV.');
    if (!subj.sqft) notes.push('Add the subject’s details so the adjustments are measured against it.');
    lastArv = Math.round(arv);
    lastSummary = [`ARV calculator: ${money(arv)} from ${basis.length} adjusted comp${basis.length === 1 ? '' : 's'}`];
    if (ded.amount > 0) lastSummary.push(`Railroad / industrial: ${signed(-ded.amount)} (-${roundPct(ded.pct)}%)`);
    const adjusted = basis.map((x) => x.a.adjusted);
    const low = Math.min(...adjusted);
    const high = Math.max(...adjusted);

    const th = calc.map((x, i) => `<th>${esc(x.c.label) || `Comp ${comps.indexOf(x.c) + 1}`}</th>`).join('');
    const line = (label, cells, cls = '') => `<tr class="${cls}"><th scope="row">${label}</th>${cells.map((v) => `<td>${v}</td>`).join('')}</tr>`;
    let body = line('Sale price', calc.map((x) => money(x.c.price)));
    rowDefs.forEach(([k, label]) => {
      if (calc.every((x) => Math.round(x.a.rows[k]) === 0)) return;
      body += line(label, calc.map((x) => signed(x.a.rows[k])));
    });
    body += line('Total adjustments', calc.map((x) => `${signed(x.a.total)} <small>(${(x.a.total / x.c.price * 100).toFixed(1)}%)</small>`), 'arv-total');
    body += line('Adjusted comp', calc.map((x) => money(x.a.adjusted)), 'arv-adjusted');

    const flagHtml = calc.map((x, i) => x.flags.length
      ? `<li><strong>${esc(x.c.label) || `Comp ${comps.indexOf(x.c) + 1}`}</strong><ul>${x.flags.map(([lvl, msg]) => `<li class="arv-flag is-${lvl}">${msg}</li>`).join('')}</ul></li>`
      : '').join('');

    resultsEl.innerHTML = `
      <div class="arv-summary">
        <div class="result-card arv-main"><span>Estimated ARV</span><strong>${money(arv)}</strong><small>Average of ${basis.length} adjusted comp${basis.length === 1 ? '' : 's'}${arv !== base ? ` (${money(base)} before haircuts)` : ''}</small></div>
        <div class="result-card"><span>Adjusted comp range</span><strong>${money(low)} – ${money(high)}</strong><small>Spread ${money(high - low)}${high > 0 ? ` (${((high - low) / high * 100).toFixed(1)}%)` : ''}</small></div>
        <div class="result-card"><span>Price tier</span><strong>${tier === 'low' ? 'Under $500K' : tier === 'mid' ? '$500K – $1M' : '$1M+'}</strong><small>${r.pct ? 'Traffic uses percentages' : 'Flat-dollar adjustments'}; based on average comp price.</small></div>
      </div>
      ${ded.amount > 0 ? `<div class="arv-ded"><span>Averaged adjusted comps</span><strong>${money(base)}</strong><span>Railroad / industrial</span><strong>${signed(-ded.amount)} (-${roundPct(ded.pct)}%)</strong><span>Adjusted ARV</span><strong>${money(base - ded.amount)}</strong></div>` : ''}
      <div class="reference-table-wrap" role="region" aria-label="Adjusted comps" tabindex="0">
        <table class="reference-table arv-table"><thead><tr><th></th>${th}</tr></thead><tbody>${body}</tbody></table>
      </div>
      ${flagHtml ? `<div class="arv-flags"><h4>Comp warnings</h4><ul>${flagHtml}</ul></div>` : ''}
      ${notes.length ? `<ul class="arv-notes">${notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
      <p class="arv-math">Comp sale price ± market ± features ± location ± extra space = adjusted comp. Average of adjusted comps = ARV. ARV is the ceiling; the buyer's number is the offer.</p>`;
    document.getElementById('arv-use').disabled = false;
  }

  function renderValues(r, tier, s) {
    const m = (n) => money(n);
    const p = (n) => `${(n * 100).toFixed(1)}%`;
    const traffic = (k) => (r.pct ? `${p(r[k])} of comp price` : m(r[k]));
    valuesEl.innerHTML = `<table class="reference-table"><tbody>
      <tr><th scope="row">Bedroom</th><td>${m(r.bed)} per bed (diminishing past 4–5)</td></tr>
      <tr><th scope="row">Full / half bath</th><td>${m(r.bath)} / ${m(r.half)}</td></tr>
      <tr><th scope="row">Garage</th><td>${m(r.garage)}${s.extreme ? ' (extreme climate)' : ''}</td></tr>
      <tr><th scope="row">Carport</th><td>${m(r.carport)}</td></tr>
      <tr><th scope="row">Pool</th><td>${m(r.pool)}</td></tr>
      <tr><th scope="row">Backs / sides / fronts a major road</th><td>${traffic('backs')} / ${traffic('sides')} / ${traffic('fronts')}</td></tr>
      <tr><th scope="row">Market direction</th><td>±${m(r.market)}</td></tr>
      <tr><th scope="row">Stale comp</th><td>−${p(r.stale)} (older than ${s.market === 'buyer' ? 90 : 180} days${s.market === 'seller' ? '; not applied in a seller\'s market' : ''})</td></tr>
      <tr><th scope="row">Finished basement / guest house</th><td>50% of the comp's price per sq ft</td></tr>
      <tr><th scope="row">ADU built on own parcel</th><td>100% of its value (enter the value)</td></tr>
    </tbody></table>`;
  }

  function esc(t) {
    return String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  propsEl.addEventListener('input', render);
  propsEl.addEventListener('change', render);
  panel.querySelectorAll('[data-arv-setting]').forEach((el) => {
    el.addEventListener('input', render);
    el.addEventListener('change', render);
  });
  panel.addEventListener('change', (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || input.type !== 'number' || input.value === '') return;
    const value = Number(input.value);
    const min = input.min === '' ? -Infinity : Number(input.min);
    const max = input.max === '' ? Infinity : Number(input.max);
    const clamped = Math.min(max, Math.max(min, value));
    if (value !== clamped) {
      input.value = String(clamped);
      render();
    }
  });

  document.getElementById('arv-add-comp').addEventListener('click', () => {
    if (compCount >= MAX_COMPS) return;
    compCount += 1;
    buildCards();
    render();
  });

  indSelect.addEventListener('change', () => {
    dedEdited = false;
    render();
  });
  indPct.addEventListener('input', () => {
    dedEdited = true;
    render();
  });
  window.arvSummaryLines = () => lastSummary.slice();

  document.getElementById('arv-reset').addEventListener('click', () => {
    indSelect.value = 'none';
    indPct.value = '0';
    dedEdited = false;
    compCount = 3;
    propsEl.innerHTML = '';
    buildCards();
    statusEl.textContent = '';
    render();
  });

  document.getElementById('arv-use').addEventListener('click', () => {
    if (!lastArv) return;
    const arvInput = document.getElementById('deal-arv');
    arvInput.value = String(lastArv);
    arvInput.dispatchEvent(new Event('input', { bubbles: true }));
    statusEl.textContent = `Deal ARV set to ${money(lastArv)}. Open any other tab to use it.`;
  });

  // Prefill the subject's square footage from the property details the first time the tab opens.
  document.querySelectorAll('.calc-tab[data-strategy="arv"]').forEach((tab) => {
    tab.addEventListener('click', () => {
      const sqft = document.getElementById('deal-sqft');
      const subjectSqft = propsEl.querySelector('.arv-card[data-role="subject"] [data-f="sqft"]');
      if (sqft && Number(sqft.value) > 0 && subjectSqft && !subjectSqft.value) {
        subjectSqft.value = sqft.value;
        render();
      }
    });
  });

  const guide = document.getElementById('arv-guide');
  const rentalGuide = document.getElementById('rental-guide');
  const flipGuide = document.getElementById('flip-guide');
  const wholetailGuide = document.getElementById('wholetail-guide');
  const novationGuide = document.getElementById('novation-guide');
  const generalCopy = document.getElementById('calc-general-guide');
  function syncGuide() {
    const active = document.querySelector('.calc-tab.is-active');
    const isArv = !panel.hidden;
    const isRental = !!active && active.dataset.strategy === 'rental';
    const isFlip = !!active && active.dataset.strategy === 'flip';
    const isWholetail = !!active && active.dataset.strategy === 'wholetail';
    const isNovation = !!active && active.dataset.strategy === 'novation';
    if (guide) guide.hidden = !isArv;
    if (rentalGuide) rentalGuide.hidden = !isRental;
    if (flipGuide) flipGuide.hidden = !isFlip;
    if (wholetailGuide) wholetailGuide.hidden = !isWholetail;
    if (novationGuide) novationGuide.hidden = !isNovation;
    if (generalCopy) generalCopy.hidden = isArv || isRental || isFlip || isWholetail || isNovation;
  }
  new MutationObserver(syncGuide).observe(panel, { attributes: true, attributeFilter: ['hidden'] });
  document.querySelectorAll('.calc-tab').forEach((tab) => {
    new MutationObserver(syncGuide).observe(tab, { attributes: true, attributeFilter: ['class'] });
  });
  syncGuide();

  buildCards();
  render();
})();

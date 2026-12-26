/* JV Split Calculator: illustrative math only. No network calls. */
(function () {
  'use strict';

  /* Public JV splits. Cash assignments: 60/40 in the partner's favor when the deal size
     (the spread: end-buyer price minus contract price) is at least CASH_MIN_DEAL, otherwise 50/50.
     Novations and Sub2 (creative): 50/50 at any size. */
  var CASH_MIN_DEAL = 10000;
  var STRUCTURES = [
    { id: 'jv-calc-cash60', you: 0.6, kind: 'cash-high' },
    { id: 'jv-calc-cash50', you: 0.5, kind: 'cash-low' },
    { id: 'jv-calc-creative', you: 0.5, kind: 'creative' }
  ];

  var EXAMPLE = { contract: '90000', resale: '120000', costs: '4000' };

  /* Parse a user-entered money string. Returns null when empty, NaN when invalid. */
  function parseMoney(raw) {
    if (raw === null || raw === undefined) { return null; }
    var s = String(raw).replace(/[$,\s]/g, '');
    if (s === '') { return null; }
    if (!/^-?\d*\.?\d+$/.test(s) && !/^-?\d+\.?$/.test(s)) { return NaN; }
    var n = parseFloat(s);
    if (!isFinite(n)) { return NaN; }
    return n;
  }

  function roundCents(n) {
    return Math.round(n * 100) / 100;
  }

  /* Pure compute: returns { ready, spread, pool, shortfall, splits[] } */
  function compute(contract, resale, costs) {
    var c = contract, r = resale, k = costs;
    var out = { ready: false, invalid: false, negative: false, spread: 0, pool: 0, shortfall: 0, cashTier: null, splits: [] };
    if (c === null || r === null) { return out; }
    if (isNaN(c) || isNaN(r) || (k !== null && isNaN(k))) { out.invalid = true; return out; }
    if (c < 0 || r < 0 || (k !== null && k < 0)) { out.negative = true; return out; }
    if (k === null) { k = 0; }
    out.ready = true;
    out.spread = roundCents(r - c);
    out.cashTier = out.spread >= CASH_MIN_DEAL ? 'cash-high' : 'cash-low';
    var raw = out.spread - k;
    if (raw < 0) {
      out.shortfall = roundCents(-raw);
      out.pool = 0;
    } else {
      out.pool = roundCents(raw);
    }
    for (var i = 0; i < STRUCTURES.length; i++) {
      var you = roundCents(out.pool * STRUCTURES[i].you);
      out.splits.push({ id: STRUCTURES[i].id, kind: STRUCTURES[i].kind, you: you, desk: roundCents(out.pool - you) });
    }
    return out;
  }

  function money(n) {
    var v = roundCents(Math.abs(n));
    var parts = v.toFixed(2).split('.');
    var whole = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    var s = '$' + whole;
    if (parts[1] !== '00') { s += '.' + parts[1]; }
    return (n < 0 && v !== 0 ? '-' : '') + s;
  }

  function init() {
    var elContract = document.getElementById('jv-contract');
    var elResale = document.getElementById('jv-resale');
    var elCosts = document.getElementById('jv-costs');
    if (!elContract || !elResale || !elCosts) { return; }
    var elPool = document.getElementById('jv-pool');
    var elMsg = document.getElementById('jv-calc-msg');
    var btnExample = document.getElementById('jv-calc-example');
    var btnReset = document.getElementById('jv-calc-reset');

    function setText(id, text) {
      var el = document.getElementById(id);
      if (el) { el.textContent = text; }
    }

    /* Mark which cash card applies to the entered deal size; creative is always shown as-is. */
    function markCards(cashTier) {
      var i, card, badge, kind, applies;
      for (i = 0; i < STRUCTURES.length; i++) {
        kind = STRUCTURES[i].kind;
        card = document.getElementById(STRUCTURES[i].id + '-card');
        badge = document.getElementById(STRUCTURES[i].id + '-badge');
        if (!card) { continue; }
        card.classList.remove('is-match');
        card.classList.remove('is-dim');
        if (badge) { badge.textContent = ''; }
        if (kind === 'creative') {
          if (badge) { badge.textContent = 'For novations and Sub2 deals of any size'; }
          continue;
        }
        if (!cashTier) { continue; }
        applies = (kind === cashTier);
        card.classList.add(applies ? 'is-match' : 'is-dim');
        if (badge) { badge.textContent = applies ? 'Applies to your cash deal size' : 'Does not apply at your cash deal size'; }
      }
    }

    function clearOutputs() {
      var i;
      if (elPool) { elPool.textContent = '$0'; }
      for (i = 0; i < STRUCTURES.length; i++) {
        setText(STRUCTURES[i].id + '-you', '$0');
        setText(STRUCTURES[i].id + '-desk', '$0');
      }
      markCards(null);
    }

    function update() {
      var res = compute(parseMoney(elContract.value), parseMoney(elResale.value), parseMoney(elCosts.value));
      var i, msg = '';
      if (!res.ready) {
        clearOutputs();
        if (res.invalid) {
          msg = 'Please enter numbers only, such as 90000 or $90,000.';
        } else if (res.negative) {
          msg = 'Please enter amounts of zero or more.';
        } else {
          msg = 'Enter your contract price and the end-buyer price to see the split.';
        }
        if (elMsg) { elMsg.textContent = msg; }
        return;
      }
      if (elPool) { elPool.textContent = money(res.pool); }
      for (i = 0; i < res.splits.length; i++) {
        setText(res.splits[i].id + '-you', money(res.splits[i].you));
        setText(res.splits[i].id + '-desk', money(res.splits[i].desk));
      }
      markCards(res.cashTier);
      if (res.spread < 0) {
        msg = 'The end-buyer price is below your contract price, so there is no spread to split. Check your prices.';
      } else if (res.shortfall > 0) {
        msg = 'Costs are ' + money(res.shortfall) + ' more than the spread, so there is no profit to split in this scenario. Check your prices or costs.';
      } else if (res.spread === 0 && res.pool === 0) {
        msg = 'The end-buyer price equals your contract price, so there is no spread to split.';
      } else {
        msg = 'Spread of ' + money(res.spread) + ' minus costs leaves a profit pool of ' + money(res.pool) + '. '
          + (res.cashTier === 'cash-high'
              ? 'A cash deal of this size meets the ' + money(CASH_MIN_DEAL) + ' minimum, so the 60/40 cash split applies. '
              : 'A cash deal of this size is under the ' + money(CASH_MIN_DEAL) + ' minimum, so it splits 50/50. ')
          + 'Novations and Sub2 are 50/50. Your signed JV agreement defines the final pool.';
      }
      if (elMsg) { elMsg.textContent = msg; }
    }

    var fields = [elContract, elResale, elCosts];
    var i;
    for (i = 0; i < fields.length; i++) {
      fields[i].addEventListener('input', update);
      fields[i].addEventListener('change', update);
    }
    if (btnExample) {
      btnExample.addEventListener('click', function () {
        elContract.value = EXAMPLE.contract;
        elResale.value = EXAMPLE.resale;
        elCosts.value = EXAMPLE.costs;
        update();
      });
    }
    if (btnReset) {
      btnReset.addEventListener('click', function () {
        elContract.value = '';
        elResale.value = '';
        elCosts.value = '';
        update();
        elContract.focus();
      });
    }
    update();
  }

  if (typeof window !== 'undefined') { window.JVSplitCalc = { compute: compute, parseMoney: parseMoney, money: money, CASH_MIN_DEAL: CASH_MIN_DEAL }; }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }
})();

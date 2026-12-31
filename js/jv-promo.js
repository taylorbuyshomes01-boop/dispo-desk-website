/* Dispo Desk — /jv promo code + referral partner links.
   - Captures ?ref=<code> on /jv, stores it in localStorage, and fills the
     "Referred by" field (and the hidden referral_code field) on the JV form.
   - Builds a personal referral link from the referrer's name, email and phone.
   Nothing here submits the JV deal form. Referral sign-ups are posted to the
   GHL Referral Partner Sign-up webhook. */
(function () {
  'use strict';

  var REFERRAL_SIGNUP_WEBHOOK = 'https://services.leadconnectorhq.com/hooks/JWrxhCfzKypakgaWZVom/webhook-trigger/d7c3c4c9-1e45-429c-a4ed-512d1c9fc372';

  var REF_KEY = 'dd_jv_ref';
  var PARTNER_KEY = 'dd_jv_referral_partner';
  var BASE_URL = 'https://www.godispodesk.com/jv';

  function cleanCode(v) {
    return String(v || '').toLowerCase().replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
  }

  function store(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* storage blocked */ }
  }
  function load(key) {
    try { return localStorage.getItem(key) || ''; } catch (e) { return ''; }
  }

  /* ── 1. Capture ?ref and prefill the JV form ── */
  var params = new URLSearchParams(window.location.search);
  var incoming = cleanCode(params.get('ref'));
  if (incoming) store(REF_KEY, incoming);
  var refCode = incoming || cleanCode(load(REF_KEY));

  var codeField = document.getElementById('referral-code');
  var referredBy = document.getElementById('referred-by');
  var banner = document.getElementById('jv-ref-banner');

  if (refCode) {
    if (codeField) codeField.value = refCode;
    if (referredBy && !referredBy.value) {
      referredBy.value = refCode;
      referredBy.setAttribute('data-autofilled', 'true');
    }
    if (banner) {
      banner.hidden = false;
      var label = banner.querySelector('[data-ref-code]');
      if (label) label.textContent = refCode;
    }
  }

  /* Keep the hidden referral_code in sync if the visitor edits "Referred by". */
  var jvForm = document.getElementById('jv-form');
  if (jvForm && codeField) {
    jvForm.addEventListener('submit', function () {
      var promo = document.getElementById('promo-code');
      if (promo) promo.value = promo.value.trim().toUpperCase();
      if (referredBy) referredBy.value = referredBy.value.trim();
      if (!codeField.value && refCode) codeField.value = refCode;
    }, true); /* capture phase: runs before main.js builds the payload */
  }

  /* ── 2. Referral partner link generator ── */
  var form = document.getElementById('jv-referral-form');
  if (!form) return;

  var result = document.getElementById('jv-referral-result');
  var linkInput = document.getElementById('jv-referral-link');
  var status = document.getElementById('jv-referral-status');
  var copyBtn = document.getElementById('jv-referral-copy');
  var shareBtn = document.getElementById('jv-referral-share');
  var smsBtn = document.getElementById('jv-referral-sms');
  var emailBtn = document.getElementById('jv-referral-email');

  function hash(str) {
    var h = 5381;
    for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }

  function makeCode(name, email, phone) {
    var slug = cleanCode(name.replace(/\s+/g, '-')).slice(0, 24) || 'partner';
    var digits = String(phone || '').replace(/\D/g, '');
    return slug + '-' + hash(String(email).trim().toLowerCase() + '|' + digits);
  }

  function say(msg) { if (status) status.textContent = msg || ''; }

  function showLink(code, name) {
    var link = BASE_URL + '?ref=' + encodeURIComponent(code);
    linkInput.value = link;
    var msg = 'I\'m referring you to Dispo Desk for JV dispo. Submit your deal here: ' + link;
    if (smsBtn) smsBtn.setAttribute('data-href', 'sms:?&body=' + encodeURIComponent(msg));
    if (emailBtn) emailBtn.setAttribute('data-href', 'mailto:?subject=' + encodeURIComponent('JV your deal with Dispo Desk') + '&body=' + encodeURIComponent(msg));
    if (shareBtn) shareBtn.hidden = !(navigator.share);
    result.hidden = false;
    result.setAttribute('data-name', name || '');
  }

  var saved = load(PARTNER_KEY);
  if (saved) {
    try {
      var p = JSON.parse(saved);
      if (p && p.code) {
        ['name', 'email', 'phone'].forEach(function (k) {
          var el = form.querySelector('[name="referral_partner_' + k + '"]');
          if (el && p[k]) el.value = p[k];
        });
        showLink(p.code, p.name);
      }
    } catch (e) { /* ignore bad saved data */ }
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    var name = form.querySelector('[name="referral_partner_name"]').value.trim();
    var email = form.querySelector('[name="referral_partner_email"]').value.trim();
    var phone = form.querySelector('[name="referral_partner_phone"]').value.trim();
    var code = makeCode(name, email, phone);
    store(PARTNER_KEY, JSON.stringify({ name: name, email: email, phone: phone, code: code }));
    /* Record the referral partner in GHL (Referral Partner Sign-up workflow) so
       the code can be matched to its owner for the $100 payout. Best effort:
       the link still shows even if this call fails. */
    try {
      fetch(REFERRAL_SIGNUP_WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name, email: email, phone: phone, referral_code: code, source: 'godispodesk.com/jv referral sign-up' })
      }).catch(function () { /* ignore network errors */ });
    } catch (err) { /* ignore */ }
    showLink(code, name);
    say('Your link is ready. Copy it and share it with anyone who has a deal.');
    result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var link = linkInput.value;
      function fallback() {
        linkInput.focus();
        linkInput.select();
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
        say(ok ? 'Link copied.' : 'Press and hold the link to copy it.');
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(link).then(function () { say('Link copied.'); }, fallback);
      } else {
        fallback();
      }
    });
  }

  [smsBtn, emailBtn].forEach(function (btn) {
    if (!btn) return;
    btn.addEventListener('click', function () {
      var href = btn.getAttribute('data-href');
      if (href) window.location.href = href;
      else say('Get your referral link first.');
    });
  });

  if (shareBtn) {
    shareBtn.addEventListener('click', function () {
      if (!navigator.share) return;
      navigator.share({ title: 'JV your deal with Dispo Desk', text: 'Submit your deal to Dispo Desk:', url: linkInput.value })
        .catch(function () { /* user cancelled */ });
    });
  }
})();

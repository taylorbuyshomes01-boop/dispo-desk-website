/* Dispo Desk — main.js */

/* === PREFETCH ON HOVER — makes page clicks feel instant === */
(function () {
  var prefetched = {};
  function prefetch(url) {
    if (prefetched[url]) return;
    prefetched[url] = true;
    var link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = url;
    link.as = 'document';
    document.head.appendChild(link);
  }
  document.addEventListener('mouseover', function (e) {
    var a = e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href');
    if (href && href.startsWith('/') && !href.startsWith('//')) prefetch(href);
  }, { passive: true });
  /* Also prefetch on touchstart for mobile */
  document.addEventListener('touchstart', function (e) {
    var a = e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href');
    if (href && href.startsWith('/') && !href.startsWith('//')) prefetch(href);
  }, { passive: true });
})();

document.addEventListener('DOMContentLoaded', function () {

  /* === MOBILE NAV === */
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('nav-mobile');

  if (hamburger && mobileNav) {
    hamburger.addEventListener('click', function () {
      const isOpen = mobileNav.classList.toggle('open');
      hamburger.setAttribute('aria-expanded', String(isOpen));
    });

    /* Close mobile nav when a link is clicked */
    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mobileNav.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* === NAV SCROLL STYLE === */
  const nav = document.getElementById('nav');

  if (nav) {
    function updateNavScroll() {
      if (window.scrollY > 20) {
        nav.classList.add('scrolled');
      } else {
        nav.classList.remove('scrolled');
      }
    }

    window.addEventListener('scroll', updateNavScroll, { passive: true });
    updateNavScroll();
  }

  /* === ACTIVE NAV LINK === */
  const currentPath = window.location.pathname.replace(/\/$/, '') || '/';
  document.querySelectorAll('.nav-link').forEach(function (link) {
    const href = link.getAttribute('href').replace(/\/$/, '') || '/';
    if (href === currentPath) {
      link.classList.add('active');
    }
  });

  /* === SCROLL ANIMATIONS (Intersection Observer) === */
  const fadeEls = document.querySelectorAll('.fade-up');

  if (fadeEls.length > 0 && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    fadeEls.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    /* Fallback: show all elements if IntersectionObserver isn't supported */
    fadeEls.forEach(function (el) {
      el.classList.add('visible');
    });
  }

  /* === JV FORM — mark selects as selected for color change === */
  document.querySelectorAll('.form-select').forEach(function (sel) {
    sel.addEventListener('change', function () {
      sel.classList.toggle('selected', sel.value !== '');
    });
  });

  /* === FILE DROPZONES (drag & drop contract uploads) === */
  document.querySelectorAll('.file-drop').forEach(function (drop) {
    var input    = drop.querySelector('.file-drop-input');
    var filename = drop.querySelector('.file-drop-filename');
    if (!input) return;

    function updateFilename() {
      var file = input.files && input.files[0];
      drop.classList.toggle('has-file', !!file);
      if (filename) filename.textContent = file ? file.name : '';
    }

    input.addEventListener('change', updateFilename);

    ['dragenter', 'dragover'].forEach(function (evt) {
      drop.addEventListener(evt, function (e) {
        e.preventDefault();
        e.stopPropagation();
        drop.classList.add('drag-over');
      });
    });

    ['dragleave', 'dragend'].forEach(function (evt) {
      drop.addEventListener(evt, function (e) {
        e.preventDefault();
        e.stopPropagation();
        drop.classList.remove('drag-over');
      });
    });

    drop.addEventListener('drop', function (e) {
      e.preventDefault();
      e.stopPropagation();
      drop.classList.remove('drag-over');
      var files = e.dataTransfer && e.dataTransfer.files;
      if (files && files.length) {
        input.files = files;
        updateFilename();
      }
    });

    drop.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        input.click();
      }
    });
  });

  /* === MULTI-STEP FORM === */
  var stepTitles = ['Your Info', 'Seller & Financials', 'STAMP', 'Property & Condition', 'Comps & Final'];
  var totalSteps = 5;
  var currentStep = 1;

  var prevBtn     = document.getElementById('form-prev');
  var nextBtn     = document.getElementById('form-next');
  var submitBtn   = document.getElementById('form-submit');
  var stepCurrent = document.getElementById('step-current');
  var stepTitle   = document.getElementById('step-title');
  var progressFill = document.getElementById('progress-fill');
  var jvForm      = document.getElementById('jv-form');

  function showStep(n) {
    document.querySelectorAll('.form-fieldset[data-step]').forEach(function (fs) {
      fs.classList.toggle('step-active', fs.getAttribute('data-step') === String(n));
    });
    if (stepCurrent)  stepCurrent.textContent  = n;
    if (stepTitle)    stepTitle.textContent     = stepTitles[n - 1];
    if (progressFill) progressFill.style.width  = (n / totalSteps * 100) + '%';
    if (prevBtn)   prevBtn.style.display   = n === 1 ? 'none' : '';
    if (nextBtn)   nextBtn.style.display   = n === totalSteps ? 'none' : '';
    if (submitBtn) submitBtn.style.display = n === totalSteps ? '' : 'none';
    window.scrollTo({ top: document.getElementById('form-heading') ?
      document.getElementById('form-heading').getBoundingClientRect().top + window.scrollY - 100 : 0,
      behavior: 'smooth' });
  }

  var validationBanner = document.getElementById('form-validation-banner');

  function markFieldInvalid(el) {
    var target = el.closest('.file-drop') || el;
    target.classList.add('field-invalid');
  }
  function markFieldValid(el) {
    var target = el.closest('.file-drop') || el;
    target.classList.remove('field-invalid');
  }

  /* checkValidity() (not just "is it empty") so malformed values — e.g. a seller email
     missing the @ — get caught too, not just blank fields. */
  function validateStep(n) {
    var valid = true;
    var firstInvalid = null;
    document.querySelectorAll('.form-fieldset[data-step="' + n + '"] [required]').forEach(function (el) {
      if (!el.checkValidity()) {
        markFieldInvalid(el);
        if (!firstInvalid) firstInvalid = el;
        valid = false;
      } else {
        markFieldValid(el);
      }
    });
    if (validationBanner) validationBanner.hidden = valid;
    if (firstInvalid) {
      firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      firstInvalid.focus({ preventScroll: true });
    }
    return valid;
  }

  /* Checks every required field in the whole form, not just the current step. A field left
     invalid on an earlier step (e.g. after going Back and re-editing it) won't show up in
     validateStep(currentStep) since that step isn't active anymore — but the browser's own
     native validation on submit WILL still catch it, and then fails silently because it can't
     focus a field on a hidden step (Chrome logs "not focusable" and just aborts submission
     with no visible feedback at all). This runs first so we catch it ourselves, jump the user
     back to the right step, and show them clearly what's wrong instead. */
  function validateEntireForm() {
    var firstInvalid = null;
    var firstInvalidStep = null;
    document.querySelectorAll('#jv-form [required]').forEach(function (el) {
      if (!el.checkValidity() && !firstInvalid) {
        firstInvalid = el;
        var fieldset = el.closest('.form-fieldset[data-step]');
        firstInvalidStep = fieldset ? parseInt(fieldset.getAttribute('data-step'), 10) : null;
      }
    });
    if (!firstInvalid) return true;

    if (firstInvalidStep && firstInvalidStep !== currentStep) {
      currentStep = firstInvalidStep;
      showStep(currentStep);
    }
    validateStep(currentStep);
    return false;
  }

  /* Clear the invalid state on a field as soon as the user fixes it */
  if (jvForm) {
    jvForm.addEventListener('input', function (e) {
      if (e.target.hasAttribute('required') && e.target.checkValidity()) {
        markFieldValid(e.target);
      }
    });
  }

  if (prevBtn && nextBtn) {
    showStep(1);
    prevBtn.addEventListener('click', function () {
      if (currentStep > 1) { currentStep--; showStep(currentStep); }
    });
    nextBtn.addEventListener('click', function () {
      if (validateStep(currentStep) && currentStep < totalSteps) { currentStep++; showStep(currentStep); }
    });
  }

  /* Submit is a native type="submit" button, so the browser's own validation would otherwise
     run first — and silently break entirely if an invalid field is sitting on a step that
     isn't currently visible (see validateEntireForm above). Validate the whole form ourselves
     first so that can never happen. */
  if (submitBtn && jvForm) {
    submitBtn.addEventListener('click', function (e) {
      if (!validateEntireForm()) {
        e.preventDefault();
      }
    });
  }

  /* === SHARED FORM HELPERS — honest success/failure + required/email/phone validation === */
  var DD_FALLBACK = ' Please email dispo@lschomeinvestments.org or call/text 470-942-2958 and we will take it from there.';
  function ddPost(url, data) {
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res;
    });
  }
  function ddFormError(form, msg) {
    var el = form.querySelector('.dd-submit-error');
    if (!el) {
      el = document.createElement('p');
      el.className = 'form-disclaimer form-error dd-submit-error';
      el.setAttribute('role', 'alert');
      form.appendChild(el);
    }
    el.textContent = msg || '';
    el.hidden = !msg;
    if (msg) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function ddSendFailedMsg() {
    return 'We could not send your information, so it was NOT submitted. Please check your connection and try again.' + DD_FALLBACK;
  }
  /* Validates every control inside `container`: required, valid email, valid phone (10+ digits).
     Focuses and reports the first problem; returns true only when everything is fine. */
  function ddCheck(container) {
    var controls = container.querySelectorAll('input, select, textarea');
    for (var i = 0; i < controls.length; i++) {
      var c = controls[i];
      if (c.type === 'hidden' || c.type === 'submit' || c.type === 'button' || c.disabled) continue;
      c.setCustomValidity('');
      var v = (c.value || '').trim();
      var msg = '';
      if (c.required) {
        if ((c.type === 'checkbox' || c.type === 'radio') ? !c.checked : !v) msg = 'Please fill out this required field.';
      }
      if (!msg && c.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = 'Please enter a valid email address.';
      if (!msg && c.type === 'tel' && v && (v.replace(/\D/g, '').length < 10 || v.replace(/\D/g, '').length > 15 || /[^\d\s()+.\-x]/i.test(v))) msg = 'Please enter a valid phone number.';
      if (msg) {
        c.setCustomValidity(msg);
        c.addEventListener('input', function clr() { this.setCustomValidity(''); this.removeEventListener('input', clr); });
        c.reportValidity();
        return false;
      }
    }
    return true;
  }

  /* === JV FORM SUBMIT — posts to GHL webhook, files go to the upload service === */
  var formSuccess = document.getElementById('form-success');
  var JV_UPLOAD_SERVICE_URL = 'https://dispo-desk-uploads.onrender.com/api/jv-upload';

  if (jvForm && formSuccess) {
    jvForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var paFile  = document.getElementById('purchase-agreement-file');
      var aifFile = document.getElementById('aif-file');

      /* GHL inbound webhooks only accept JSON — file blobs can't ride along, so we
         send filenames as text here and deliver the actual files separately below */
      var data = {};
      new FormData(jvForm).forEach(function (val, key) {
        if (val instanceof File) {
          if (val.name) data[key + '_filename'] = val.name;
        } else {
          data[key] = val;
        }
      });

      /* Build a combined full_address field for GHL */
      var parts = [data.property_address, data.city, data.state].filter(Boolean);
      data.full_address = parts.join(', ');

      var jvSubmitBtn = document.getElementById('form-submit');
      var jvSubmitLabel = jvSubmitBtn ? jvSubmitBtn.innerHTML : '';
      if (jvSubmitBtn) { jvSubmitBtn.disabled = true; jvSubmitBtn.textContent = 'Submitting...'; }
      ddFormError(jvForm, '');

      ddPost('https://services.leadconnectorhq.com/hooks/JWrxhCfzKypakgaWZVom/webhook-trigger/f730990a-142e-409c-b03a-74fdf3cf6633', data)
        .then(function () {
          jvForm.classList.add('hidden');
          formSuccess.classList.add('visible');
          formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });

          /* Deliver the documents (if any) and assign the contact to the selected rep via the
             upload service. Best effort and only after the deal itself was accepted. */
          var uploadData = new FormData();
          uploadData.append('email', data.email || '');
          uploadData.append('first_name', data.first_name || '');
          uploadData.append('last_name', data.last_name || '');
          uploadData.append('phone', data.phone || '');
          uploadData.append('rep', data.rep || '');
          if (paFile && paFile.files[0])  uploadData.append('purchase_agreement', paFile.files[0]);
          if (aifFile && aifFile.files[0]) uploadData.append('attorney_in_fact', aifFile.files[0]);

          fetch(JV_UPLOAD_SERVICE_URL, { method: 'POST', body: uploadData })
            .catch(function (err) { console.error('JV document upload / rep assignment failed:', err); });
        })
        .catch(function (err) {
          console.error('JV deal submission failed:', err);
          ddFormError(jvForm, ddSendFailedMsg());
          if (jvSubmitBtn) { jvSubmitBtn.disabled = false; jvSubmitBtn.innerHTML = jvSubmitLabel; }
        });
    });
  }

  /* === DEAL SUBMISSION FORM — posts to GHL webhook === */
  var dealForm        = document.getElementById('deal-form');
  var dealFormSuccess = document.getElementById('deal-form-success');

  if (dealForm && dealFormSuccess) {
    dealForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!ddCheck(dealForm)) return;
      var data = {};
      new FormData(dealForm).forEach(function (val, key) { data[key] = val; });
      data.full_address = [data.property_address, data.city, data.state, data.zip].filter(Boolean).join(', ');
      data.notification_email = 'mojocapitalfunding@gmail.com';
      data.notification_subject = 'New Deal Submission — ' + data.first_name + ' ' + data.last_name + ' — ' + (data.property_address || '');

      var dealBtn = dealForm.querySelector('button[type="submit"]');
      var dealBtnLabel = dealBtn ? dealBtn.innerHTML : '';
      if (dealBtn) { dealBtn.disabled = true; dealBtn.textContent = 'Submitting...'; }
      ddFormError(dealForm, '');

      ddPost('https://services.leadconnectorhq.com/hooks/JWrxhCfzKypakgaWZVom/webhook-trigger/a9b79ff7-7a24-4ff5-909d-0da18354a071', data)
        .then(function () {
          dealForm.classList.add('hidden');
          dealFormSuccess.classList.add('visible');
          dealFormSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
        })
        .catch(function (err) {
          console.error('Deal submission failed:', err);
          ddFormError(dealForm, ddSendFailedMsg());
          if (dealBtn) { dealBtn.disabled = false; dealBtn.innerHTML = dealBtnLabel; }
        });
    });
  }

  /* === PROOF OF FUNDS FORM — posts to GHL webhook === */
  var pofForm        = document.getElementById('pof-form');
  var pofFormSuccess = document.getElementById('pof-form-success');

  if (pofForm && pofFormSuccess) {
    var pofDownload = document.getElementById('pof-download');
    var pofActions = document.getElementById('pof-actions');
    var pofStartOver = document.getElementById('pof-start-over');
    var pofOpen = document.getElementById('pof-open');
    var pofResultCard = document.getElementById('pof-result-card');
    var pofVerificationId = document.getElementById('pof-verification-id');
    var pofFileName = document.getElementById('pof-file-name');
    var pofTemplateStatus = document.getElementById('pof-template-status');
    var pofBlobUrl = null;
    var mojoCapitalEmail = 'mojocapitalfunding@gmail.com';

    function setPofLoading(isLoading) {
      var btn = pofForm.querySelector('.form-submit-btn');
      if (!btn) return;
      btn.disabled = isLoading;
      btn.textContent = isLoading ? 'Generating Letter...' : 'Request My POF Letter';
    }

    function showPofResult(result) {
      if (pofBlobUrl) URL.revokeObjectURL(pofBlobUrl);
      var blob = new Blob([result.bytes], { type: 'application/pdf' });
      pofBlobUrl = URL.createObjectURL(blob);

      if (pofDownload) {
        pofDownload.href = pofBlobUrl;
        pofDownload.download = result.filename;
      }
      if (pofOpen) pofOpen.href = pofBlobUrl;
      if (pofVerificationId) pofVerificationId.textContent = result.submissionId || 'Generated';
      if (pofFileName) pofFileName.textContent = result.filename;
      if (pofTemplateStatus) pofTemplateStatus.textContent = result.usedTemplate ? 'Exact MOJO template' : 'Fallback letter';
      if (pofResultCard) pofResultCard.hidden = false;
      if (pofActions) pofActions.hidden = false;

      pofForm.classList.add('hidden');
      pofFormSuccess.classList.add('visible');
      pofFormSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    function createPofSubmissionId() {
      var stamp = new Date().toISOString().replace(/[-:.TZ]/g, '').slice(0, 14);
      var random = Math.random().toString(36).slice(2, 8).toUpperCase();
      return 'POF-' + stamp + '-' + random;
    }

    function labelSelectValue(selectId, fallback) {
      var select = document.getElementById(selectId);
      if (!select || select.selectedIndex < 0) return fallback || '';
      return select.options[select.selectedIndex].text || fallback || '';
    }

    function buildMojoEmailBody(data) {
      return [
        'A new Proof of Funds letter was generated on godispodesk.com.',
        '',
        'Verification ID: ' + data.pof_submission_id,
        'Generated At: ' + data.pof_generated_at,
        '',
        'Requester:',
        data.first_name + ' ' + data.last_name,
        data.company_name ? 'Company / Entity: ' + data.company_name : 'Company / Entity: Not provided',
        'Email: ' + data.email,
        'Phone: ' + data.phone,
        '',
        'Deal:',
        'Property Address: ' + data.pof_property_address,
        'Purchase Price: ' + data.pof_purchase_price,
        'Target Closing Date: ' + data.pof_closing_date,
        'Transaction Type: ' + data.pof_transaction_type_label,
        '',
        'Notes:',
        data.pof_notes || 'None provided',
        '',
        'Use this verification ID and deal summary to confirm the letter if the buyer, seller, title company, or agent calls.'
      ].join('\n');
    }

    function sendPofNotification(data, result) {
      var notificationPayload = Object.assign({}, data, {
        pof_pdf_filename: result.filename,
        pof_template_used: result.usedTemplate ? 'yes' : 'no',
        notification_email: mojoCapitalEmail,
        notification_subject: 'POF Generated - ' + data.pof_submission_id + ' - ' + data.pof_property_address,
        notification_body: buildMojoEmailBody(data),
        source: 'godispodesk.com/deals#proof-of-funds',
        submitted_at: data.pof_generated_at
      });

      /* Webhook URL lives in /js/site-config.js (webhooks.proofOfFunds).
         Resolves only on a 2xx response; rejects if the hook is unset or delivery fails. */
      var url = (window.DD_CONFIG && window.DD_CONFIG.webhooks && window.DD_CONFIG.webhooks.proofOfFunds) || '';
      return window.DDForms.postJson(url, notificationPayload);
    }

    function setPofNotifyWarning(message) {
      var warn = document.getElementById('pof-notify-warning');
      if (!warn) return;
      warn.textContent = message || '';
      warn.hidden = !message;
    }

    if (pofStartOver) {
      pofStartOver.addEventListener('click', function () {
        if (pofBlobUrl) URL.revokeObjectURL(pofBlobUrl);
        pofBlobUrl = null;
        if (pofDownload) pofDownload.removeAttribute('href');
        if (pofOpen) pofOpen.removeAttribute('href');
        if (pofResultCard) pofResultCard.hidden = true;
        if (pofActions) pofActions.hidden = true;
        pofForm.reset();
        pofForm.querySelectorAll('.form-select').forEach(function (sel) {
          sel.classList.remove('selected');
        });
        pofForm.classList.remove('hidden');
        pofFormSuccess.classList.remove('visible');
        pofForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    pofForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (!pofForm.checkValidity()) {
        pofForm.reportValidity();
        return;
      }

      setPofLoading(true);
      var data = {};
      new FormData(pofForm).forEach(function (val, key) { data[key] = val; });
      data.pof_submission_id = createPofSubmissionId();
      data.pof_generated_at = new Date().toISOString();
      data.pof_transaction_type_label = labelSelectValue('p-transaction', data.pof_transaction_type);

      try {
        var result = await window.DispoDeskPofLetter.generate(data);
        setPofNotifyWarning('');
        showPofResult(result);
        /* The letter is generated in the browser, so it is always shown. The team notification
           is reported honestly: if it does not deliver, the requester is told to contact us. */
        sendPofNotification(data, result).catch(function (notifyErr) {
          console.error('POF notification not delivered:', notifyErr);
          var c = (window.DD_CONFIG && window.DD_CONFIG.contact) || {};
          setPofNotifyWarning('Your letter is ready, but we could not automatically notify the funding team. Please email ' +
            (c.email || 'dispo@lschomeinvestments.org') + ' or call/text ' + (c.phone || '470-942-2958') +
            ' and include verification ID ' + data.pof_submission_id + ' so we can confirm your letter.');
        });
      } catch (err) {
        alert('We could not generate the PDF in this browser. Please try again or contact the team.');
      } finally {
        setPofLoading(false);
      }
    });
  }

  /* === 30 FOR 30 COUNTDOWN TIMER — 1st & 3rd Tuesday, 7PM ET, starts Aug 4 2026 === */
  (function () {
    var cdDays    = document.getElementById('cd-days');
    var cdHours   = document.getElementById('cd-hours');
    var cdMins    = document.getElementById('cd-mins');
    var cdSecs    = document.getElementById('cd-secs');
    var cdDot     = document.getElementById('cd-status-dot');
    var cdLabel   = document.getElementById('cd-status-label');
    var cdDate    = document.getElementById('cd-session-date');
    var cdNote    = document.getElementById('cd-note');
    var meetBtn   = document.getElementById('meet-btn');
    var meetTxt   = document.getElementById('meet-btn-text');

    if (!cdDays) return;

    function pad(n) { return String(n).padStart(2, '0'); }

    /* UTC ms for 7PM Eastern on a calendar date */
    function startUTC(y, mo, d) {
      var noon = new Date(Date.UTC(y, mo, d, 12, 0, 0));
      var etH = 8;
      try {
        var p = new Intl.DateTimeFormat('en-US', {
          timeZone: 'America/New_York', hour: 'numeric', hour12: false
        }).formatToParts(noon).find(function (x) { return x.type === 'hour'; });
        if (p) etH = parseInt(p.value, 10);
      } catch (e) {}
      return Date.UTC(y, mo, d, 0, 0, 0) + (19 + (12 - etH)) * 3600000;
    }

    /* UTC ms for midnight ET on the same calendar date (end of session) */
    function endUTC(y, mo, d) {
      var noon = new Date(Date.UTC(y, mo, d, 12, 0, 0));
      var etH = 8;
      try {
        var p = new Intl.DateTimeFormat('en-US', {
          timeZone: 'America/New_York', hour: 'numeric', hour12: false
        }).formatToParts(noon).find(function (x) { return x.type === 'hour'; });
        if (p) etH = parseInt(p.value, 10);
      } catch (e) {}
      return Date.UTC(y, mo, d, 0, 0, 0) + (24 + (12 - etH)) * 3600000;
    }

    /* Series starts Aug 4 2026 — filter out any earlier dates */
    var SERIES_START = startUTC(2026, 7, 4); /* month is 0-indexed: 7 = August */

    function buildMeetings() {
      var list = [];
      for (var m = 0; m <= 3; m++) {
        var ref = new Date();
        ref.setDate(1);
        ref.setMonth(ref.getMonth() + m);
        var y = ref.getFullYear(), mo = ref.getMonth();
        var d = new Date(y, mo, 1);
        while (d.getDay() !== 2) d.setDate(d.getDate() + 1);
        var first = d.getDate();
        [first, first + 14].forEach(function (day) {
          var s = startUTC(y, mo, day);
          if (s >= SERIES_START) {
            list.push({ start: s, end: endUTC(y, mo, day), y: y, mo: mo, day: day });
          }
        });
      }
      list.sort(function (a, b) { return a.start - b.start; });
      return list;
    }

    function tick() {
      var now  = Date.now();
      var list = buildMeetings();

      /* Are we live right now? */
      var live = null;
      for (var i = 0; i < list.length; i++) {
        if (now >= list[i].start && now < list[i].end) { live = list[i]; break; }
      }

      if (live) {
        /* ── LIVE STATE ── */
        cdDays.textContent  = '00';
        cdHours.textContent = '00';
        cdMins.textContent  = '00';
        cdSecs.textContent  = '00';
        if (cdDot)   { cdDot.className = 'cd-status-dot live'; }
        if (cdLabel) { cdLabel.textContent = 'LIVE NOW'; }
        if (cdDate)  { cdDate.textContent  = 'HAPPENING NOW — WE\'RE ON'; }
        if (meetBtn) {
          meetBtn.classList.remove('cd-btn-locked');
          meetBtn.classList.add('cd-btn-live');
          meetBtn.removeAttribute('aria-disabled');
        }
        if (meetTxt) { meetTxt.textContent = 'JOIN NOW — LIVE'; }
        if (cdNote)  { cdNote.textContent  = 'Session ends at midnight ET'; }
        return;
      }

      /* ── COUNTDOWN STATE ── */
      var next = null;
      for (var j = 0; j < list.length; j++) {
        if (list[j].start > now) { next = list[j]; break; }
      }
      if (!next) return;

      var diff = next.start - now;
      cdDays.textContent  = pad(Math.floor(diff / 86400000));
      cdHours.textContent = pad(Math.floor((diff % 86400000) / 3600000));
      cdMins.textContent  = pad(Math.floor((diff % 3600000)  / 60000));
      cdSecs.textContent  = pad(Math.floor((diff % 60000)    / 1000));

      if (cdDot)   { cdDot.className = 'cd-status-dot'; }
      if (cdLabel) { cdLabel.textContent = 'NEXT SESSION'; }
      if (cdDate) {
        try {
          cdDate.textContent = new Intl.DateTimeFormat('en-US', {
            timeZone: 'America/New_York',
            weekday: 'long', month: 'long', day: 'numeric'
          }).format(new Date(next.start)) + '  ·  7:00 PM ET';
        } catch (e) {
          cdDate.textContent = new Date(next.start).toDateString() + ' · 7:00 PM ET';
        }
      }
      if (meetBtn) {
        meetBtn.classList.add('cd-btn-locked');
        meetBtn.classList.remove('cd-btn-live');
        meetBtn.setAttribute('aria-disabled', 'true');
      }
      if (meetTxt) { meetTxt.textContent = 'Opens at 7PM ET'; }
      if (cdNote)  { cdNote.textContent  = 'Button activates the moment the session goes live'; }
    }

    tick();
    setInterval(tick, 1000);
  })();

  /* === PARTNER INQUIRY FORM — posts to the Partner Inquiry GHL webhook (url in /js/site-config.js) === */
  var partnerForm        = document.getElementById('partner-form');
  var partnerFormSuccess = document.getElementById('partner-form-success');

  if (partnerForm && partnerFormSuccess) {
    var partnerError  = document.getElementById('partner-form-error');
    var partnerSubmit = partnerForm.querySelector('button[type="submit"]');
    var partnerLabel  = partnerSubmit ? partnerSubmit.textContent : 'Submit Inquiry';

    partnerForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (partnerError) partnerError.hidden = true;
      if (!partnerForm.checkValidity()) {
        partnerForm.reportValidity();
        return;
      }

      var data = {};
      new FormData(partnerForm).forEach(function (val, key) { data[key] = val; });
      data.source = 'godispodesk.com/partner-inquiry';
      data.submitted_at = new Date().toISOString();
      data.notification_subject = 'New Partner Inquiry - ' + data.first_name + ' ' + data.last_name +
        (data.company_name ? ' - ' + data.company_name : '');

      if (partnerSubmit) { partnerSubmit.disabled = true; partnerSubmit.textContent = 'Submitting...'; }
      var url = (window.DD_CONFIG && window.DD_CONFIG.webhooks && window.DD_CONFIG.webhooks.partnerInquiry) || '';

      window.DDForms.postJson(url, data).then(function () {
        partnerForm.classList.add('hidden');
        partnerFormSuccess.classList.add('visible');
        partnerFormSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (typeof window.gtag === 'function') window.gtag('event', 'generate_lead', { form: 'partner_inquiry' });
      }).catch(function (err) {
        console.error('Partner inquiry not delivered:', err);
        if (partnerError) {
          partnerError.textContent = window.DDForms.errorMessage(err);
          partnerError.hidden = false;
          partnerError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }).then(function () {
        if (partnerSubmit) { partnerSubmit.disabled = false; partnerSubmit.textContent = partnerLabel; }
      });
    });
  }

  /* === COLLABORATION INTAKE FORM — posts to GHL webhook === */
  var collaborationForm = document.getElementById('collaboration-form');
  var collaborationFormSuccess = document.getElementById('collaboration-form-success');

  if (collaborationForm && collaborationFormSuccess) {
    collaborationForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!collaborationForm.checkValidity()) {
        collaborationForm.reportValidity();
        return;
      }
      if (!ddCheck(collaborationForm)) return;

      var data = {};
      new FormData(collaborationForm).forEach(function (val, key) {
        if (key === 'lead_generation_strategy') return;
        data[key] = val;
      });

      data.lead_generation_strategy = Array.from(
        collaborationForm.querySelectorAll('input[name="lead_generation_strategy"]:checked')
      ).map(function (cb) { return cb.value; }).join(', ');
      data.notification_email = 'joey@lschomeinvestments.org';
      data.notification_subject = 'New Collaboration Intake - ' + data.first_name + ' ' + data.last_name;
      data.submitted_at = new Date().toISOString();
      data.source = 'godispodesk.com/collaboration-intake';

      var collabBtn = collaborationForm.querySelector('button[type="submit"]');
      var collabBtnLabel = collabBtn ? collabBtn.innerHTML : '';
      if (collabBtn) { collabBtn.disabled = true; collabBtn.textContent = 'Submitting...'; }
      ddFormError(collaborationForm, '');

      ddPost('https://services.leadconnectorhq.com/hooks/JWrxhCfzKypakgaWZVom/webhook-trigger/0ac6210b-34c5-44b6-9b1f-d9302bb3f940', data)
        .then(function () {
          collaborationForm.classList.add('hidden');
          collaborationFormSuccess.classList.add('visible');
          collaborationFormSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
        })
        .catch(function (err) {
          console.error('Collaboration intake failed:', err);
          ddFormError(collaborationForm, ddSendFailedMsg());
          if (collabBtn) { collabBtn.disabled = false; collabBtn.innerHTML = collabBtnLabel; }
        });
    });
  }

  /* === BUYERS LIST FORM === */
  var buyersFormEl      = document.getElementById('buyers-form-el');
  var buyersFormSuccess = document.getElementById('buyers-form-success');

  if (buyersFormEl && buyersFormSuccess) {
    var bFieldsets = buyersFormEl.querySelectorAll('.form-fieldset[data-step]');
    var bStep      = 1;

    function showBStep(n) {
      bFieldsets.forEach(function (fs) {
        fs.classList.toggle('step-active', parseInt(fs.dataset.step, 10) === n);
      });
      bStep = n;

      /* Update step dots */
      [1, 2, 3].forEach(function (i) {
        var dot = document.getElementById('b-dot-' + i);
        if (!dot) return;
        dot.classList.remove('active', 'done');
        if (i < n)      dot.classList.add('done');
        else if (i === n) dot.classList.add('active');
      });

      /* Update connecting lines */
      var l1 = document.getElementById('b-line-1');
      var l2 = document.getElementById('b-line-2');
      if (l1) l1.style.width = n > 1 ? '100%' : '0%';
      if (l2) l2.style.width = n > 2 ? '100%' : '0%';
    }

    function scrollToForm() {
      var formSection = document.getElementById('buyers-form');
      if (formSection) formSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    var bNext1 = document.getElementById('b-next-1');
    var bPrev2 = document.getElementById('b-prev-2');
    var bNext2 = document.getElementById('b-next-2');
    var bPrev3 = document.getElementById('b-prev-3');

    function bStepFieldset(n) { return buyersFormEl.querySelector('.form-fieldset[data-step="' + n + '"]'); }
    if (bNext1) bNext1.addEventListener('click', function () { if (!ddCheck(bStepFieldset(1))) return; showBStep(2); scrollToForm(); });
    if (bPrev2) bPrev2.addEventListener('click', function () { showBStep(1); scrollToForm(); });
    if (bNext2) bNext2.addEventListener('click', function () { if (!ddCheck(bStepFieldset(2))) return; showBStep(3); scrollToForm(); });
    if (bPrev3) bPrev3.addEventListener('click', function () { showBStep(2); scrollToForm(); });

    buyersFormEl.addEventListener('submit', function (e) {
      e.preventDefault();
      /* Validate every step; jump back to the first step that has a problem */
      for (var vs = 1; vs <= 3; vs++) {
        var vfs = bStepFieldset(vs);
        if (vfs && !ddCheck(vfs)) {
          if (vs !== bStep) { showBStep(vs); }
          ddCheck(vfs);
          return;
        }
      }
      var data = {};
      new FormData(buyersFormEl).forEach(function (val, key) { data[key] = val; });

      /* Collect multi-select checkbox fields as comma-separated strings */
      var getChecked = function (name) {
        return Array.from(buyersFormEl.querySelectorAll('input[name="' + name + '"]:checked'))
          .map(function (cb) { return cb.value; }).join(', ');
      };
      data.propertyType       = getChecked('propertyType');
      data.exitStrategy       = getChecked('exitStrategy');
      data.acquisitionMethod  = getChecked('acquisitionMethod');

      var buyersBtn = buyersFormEl.querySelector('button[type="submit"]');
      var buyersBtnLabel = buyersBtn ? buyersBtn.innerHTML : '';
      if (buyersBtn) { buyersBtn.disabled = true; buyersBtn.textContent = 'Submitting...'; }
      ddFormError(buyersFormEl, '');

      ddPost('https://services.leadconnectorhq.com/hooks/JWrxhCfzKypakgaWZVom/webhook-trigger/e7230e36-d843-4970-b50f-57ec510d11c6', data)
        .then(function () {
          buyersFormEl.classList.add('hidden');
          buyersFormSuccess.classList.remove('hidden');
          buyersFormSuccess.classList.add('visible');
          buyersFormSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
        })
        .catch(function (err) {
          console.error('Buyers list submission failed:', err);
          ddFormError(buyersFormEl, ddSendFailedMsg());
          if (buyersBtn) { buyersBtn.disabled = false; buyersBtn.innerHTML = buyersBtnLabel; }
        });
    });
  }

  /* === COMP MY DEAL — modal form, posts to GHL webhook === */
  var compModal = document.getElementById('comp-modal');
  var compForm  = document.getElementById('comp-form');

  if (compModal && compForm && typeof compModal.showModal === 'function') {
    var COMP_WEBHOOK_URL = 'https://services.leadconnectorhq.com/hooks/JWrxhCfzKypakgaWZVom/webhook-trigger/ad69d792-4330-4ffd-bddd-fc198f3fbdf0';

    var compSuccess = document.getElementById('comp-form-success');
    var compError   = document.getElementById('comp-error');
    var compSubmit  = document.getElementById('comp-submit');
    var compOpen    = document.getElementById('comp-open');

    compOpen.addEventListener('click', function () { compModal.showModal(); });
    document.getElementById('comp-close').addEventListener('click', function () { compModal.close(); });
    document.getElementById('comp-done').addEventListener('click', function () { compModal.close(); });
    /* click on the backdrop (the dialog element itself) closes it */
    compModal.addEventListener('mousedown', function (e) { if (e.target === compModal) compModal.close(); });

    compForm.addEventListener('submit', function (e) {
      e.preventDefault();
      compError.hidden = true;
      if (!compForm.checkValidity()) { compForm.reportValidity(); return; }

      if (!COMP_WEBHOOK_URL) {
        compError.textContent = 'This form is not connected yet. Please try again soon.';
        compError.hidden = false;
        return;
      }

      var data = {};
      new FormData(compForm).forEach(function (val, key) { data[key] = val; });
      data.full_address = [data.property_address, data.city, data.state, data.zip].filter(Boolean).join(', ');
      data.submitted_at = new Date().toISOString();
      data.source = 'godispodesk.com/comp-my-deal';

      compSubmit.disabled = true;
      compSubmit.textContent = 'Submitting...';

      fetch(COMP_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }).then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        compForm.classList.add('hidden');
        compSuccess.classList.add('visible');
        compModal.scrollTop = 0;
      }).catch(function () {
        compError.textContent = 'Something went wrong sending your request. Please try again.';
        compError.hidden = false;
      }).finally(function () {
        compSubmit.disabled = false;
        compSubmit.textContent = 'Submit Comp Review';
      });
    });
  }


});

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

  function validateStep(n) {
    var valid = true;
    document.querySelectorAll('.form-fieldset[data-step="' + n + '"] [required]').forEach(function (el) {
      if (!el.value.trim()) {
        el.reportValidity();
        valid = false;
      }
    });
    return valid;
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

  /* === JV FORM SUBMIT — posts to GHL webhook === */
  var jvForm      = document.getElementById('jv-form');
  var formSuccess = document.getElementById('form-success');

  if (jvForm && formSuccess) {
    jvForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var data = {};
      new FormData(jvForm).forEach(function (val, key) { data[key] = val; });

      /* Build a combined full_address field for GHL */
      var parts = [data.property_address, data.city, data.state].filter(Boolean);
      data.full_address = parts.join(', ');

      fetch('https://services.leadconnectorhq.com/hooks/JWrxhCfzKypakgaWZVom/webhook-trigger/f730990a-142e-409c-b03a-74fdf3cf6633', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }).finally(function () {
        jvForm.classList.add('hidden');
        formSuccess.classList.add('visible');
        formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
  }

  /* === DEAL SUBMISSION FORM — posts to GHL webhook === */
  var dealForm        = document.getElementById('deal-form');
  var dealFormSuccess = document.getElementById('deal-form-success');

  if (dealForm && dealFormSuccess) {
    dealForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = {};
      new FormData(dealForm).forEach(function (val, key) { data[key] = val; });
      data.full_address = [data.property_address, data.city, data.state, data.zip].filter(Boolean).join(', ');

      /* TODO: Replace DEAL_WEBHOOK_ID with actual GHL deal submission webhook URL */
      fetch('https://services.leadconnectorhq.com/hooks/JWrxhCfzKypakgaWZVom/webhook-trigger/DEAL_WEBHOOK_ID', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }).finally(function () {
        dealForm.classList.add('hidden');
        dealFormSuccess.classList.add('visible');
        dealFormSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
  }

  /* === PROOF OF FUNDS FORM — posts to GHL webhook === */
  var pofForm        = document.getElementById('pof-form');
  var pofFormSuccess = document.getElementById('pof-form-success');

  if (pofForm && pofFormSuccess) {
    pofForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = {};
      new FormData(pofForm).forEach(function (val, key) { data[key] = val; });

      /* TODO: Replace POF_WEBHOOK_ID with actual GHL POF webhook URL */
      fetch('https://services.leadconnectorhq.com/hooks/JWrxhCfzKypakgaWZVom/webhook-trigger/POF_WEBHOOK_ID', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }).finally(function () {
        pofForm.classList.add('hidden');
        pofFormSuccess.classList.add('visible');
        pofFormSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
  }

  /* === PARTNER INQUIRY FORM SUBMIT (shows success; swap action="#" for GHL webhook later) === */
  var partnerForm        = document.getElementById('partner-form');
  var partnerFormSuccess = document.getElementById('partner-form-success');

  if (partnerForm && partnerFormSuccess) {
    partnerForm.addEventListener('submit', function (e) {
      e.preventDefault();
      /* TODO: add fetch() to GHL webhook here, then show success on response */
      partnerForm.classList.add('hidden');
      partnerFormSuccess.classList.add('visible');
      partnerFormSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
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

    if (bNext1) bNext1.addEventListener('click', function () { showBStep(2); scrollToForm(); });
    if (bPrev2) bPrev2.addEventListener('click', function () { showBStep(1); scrollToForm(); });
    if (bNext2) bNext2.addEventListener('click', function () { showBStep(3); scrollToForm(); });
    if (bPrev3) bPrev3.addEventListener('click', function () { showBStep(2); scrollToForm(); });

    buyersFormEl.addEventListener('submit', function (e) {
      e.preventDefault();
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

      /* TODO: Replace BUYERS_WEBHOOK_ID with actual GHL buyers list webhook URL */
      fetch('https://services.leadconnectorhq.com/hooks/JWrxhCfzKypakgaWZVom/webhook-trigger/BUYERS_WEBHOOK_ID', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }).finally(function () {
        buyersFormEl.classList.add('hidden');
        buyersFormSuccess.classList.remove('hidden');
        buyersFormSuccess.classList.add('visible');
        buyersFormSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
  }

});

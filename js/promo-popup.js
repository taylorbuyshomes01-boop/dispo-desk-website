(function () {
  'use strict';

  var path = location.pathname.replace(/\/+$/, '').replace(/\.html$/, '') || '/';
  var isHome = path === '/' || path === '/index';
  var isCalc = path === '/calculators';
  var isAbout = path === '/about';
  var isPost = !!document.querySelector('.article-body');

  var promo = null;
  if (isPost) {
    promo = {
      key: 'dd-promo-comp',
      delay: 5000,
      eyebrow: 'Comp Portal',
      title: 'Got a deal that needs an extra set of eyes?',
      text: 'Need help with your comping and numbers? Submit your deal to our comp portal for a full deal analysis.',
      cta: 'Submit your deal for analysis',
      href: '/comp-my-deal'
    };
  } else if (isCalc) {
    promo = {
      key: 'dd-promo-video-calc',
      delay: 30000,
      eyebrow: 'Deal Calculator',
      title: 'STOP, WATCH THE VIDEO.',
      text: 'A complete break down on how to use the Deal Calculator',
      cta: 'Watch the video',
      action: 'walkthrough'
    };
  } else if (isHome || isAbout) {
    promo = {
      key: 'dd-promo-jv',
      delay: 5000,
      eyebrow: 'JV Portal',
      title: 'Have a deal that needs a buyer? Let’s JV!',
      text: 'Send us your deal and our nationwide dispo team will get it sold.',
      cta: 'Go to the JV portal',
      href: '/jv'
    };
  }
  if (!promo) return;

  // Once per browser tab: sessionStorage clears when the tab is closed.
  try {
    if (sessionStorage.getItem(promo.key)) return;
  } catch (e) { /* storage unavailable: show normally */ }

  var lastFocus = null;
  var overlay = null;

  function close() {
    if (!overlay) return;
    document.removeEventListener('keydown', onKey);
    overlay.remove();
    overlay = null;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function onKey(event) {
    if (event.key === 'Escape') close();
  }

  function show() {
    if (overlay) return;
    try {
      if (sessionStorage.getItem(promo.key)) return;
      sessionStorage.setItem(promo.key, '1');
    } catch (e) { /* ignore */ }
    lastFocus = document.activeElement;
    overlay = document.createElement('div');
    overlay.className = 'promo-overlay';

    var box = document.createElement('div');
    box.className = 'promo-box';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-labelledby', 'promo-title');

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'promo-close';
    closeBtn.setAttribute('aria-label', 'Close');
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', close);

    var eyebrow = document.createElement('p');
    eyebrow.className = 'promo-eyebrow';
    eyebrow.textContent = promo.eyebrow;

    var title = document.createElement('h2');
    title.id = 'promo-title';
    title.className = 'promo-title';
    title.textContent = promo.title;

    var text = document.createElement('p');
    text.className = 'promo-text';
    text.textContent = promo.text;

    var cta;
    if (promo.action === 'walkthrough') {
      /* Calculator page: open the existing walkthrough video lightbox instead of navigating. */
      cta = document.createElement('button');
      cta.type = 'button';
      cta.className = 'promo-cta';
      cta.textContent = promo.cta;
      cta.addEventListener('click', function () {
        var opener = document.querySelector('[data-walkthrough-open]');
        close();
        if (opener) opener.click();
      });
    } else {
      cta = document.createElement('a');
      cta.className = 'promo-cta';
      cta.href = promo.href;
      cta.textContent = promo.cta;
    }

    var later = document.createElement('button');
    later.type = 'button';
    later.className = 'promo-later';
    later.textContent = 'Maybe later';
    later.addEventListener('click', close);

    box.append(closeBtn, eyebrow, title, text, cta, later);
    overlay.appendChild(box);
    overlay.addEventListener('click', function (event) {
      if (event.target === overlay) close();
    });
    document.body.appendChild(overlay);
    document.addEventListener('keydown', onKey);
    cta.focus();
  }

  /* Trigger rules (never during the initial load / LCP, never a blind 5-second timer):
       - desktop: exit intent (mouse leaves through the top of the viewport) after 10s on page
       - all devices: the visitor has scrolled past 60% of the page and been on it 10s+
       - fallback: 60s of dwell time on desktop only (mobile relies on scroll depth)
     The popup is injected only after the window `load` event plus an idle callback. */
  var armedAt = 0;
  var fired = false;
  var isMobile = window.matchMedia && window.matchMedia('(max-width: 768px), (pointer: coarse)').matches;
  var MIN_DWELL = 10000;

  function canShow() {
    return !fired && !document.hidden && (Date.now() - armedAt) >= MIN_DWELL;
  }

  function trigger() {
    if (fired) return;
    fired = true;
    cleanup();
    show();
  }

  function onScroll() {
    var doc = document.documentElement;
    var scrollable = doc.scrollHeight - window.innerHeight;
    if (scrollable <= 0) return;
    if (window.scrollY / scrollable >= 0.6 && canShow()) trigger();
  }

  function onMouseOut(event) {
    if (event.relatedTarget === null && event.clientY <= 0 && canShow()) trigger();
  }

  var scrollPoll = null;
  var fallbackTimer = null;
  function cleanup() {
    window.removeEventListener('scroll', onScroll);
    document.removeEventListener('mouseout', onMouseOut);
    if (scrollPoll) window.clearTimeout(scrollPoll);
    if (fallbackTimer) window.clearTimeout(fallbackTimer);
  }

  function arm() {
    armedAt = Date.now();
    window.addEventListener('scroll', onScroll, { passive: true });
    /* A visitor who scrolled fast then paused still qualifies once the dwell minimum passes. */
    scrollPoll = window.setTimeout(onScroll, MIN_DWELL + 250);
    if (!isMobile) {
      document.addEventListener('mouseout', onMouseOut);
      fallbackTimer = window.setTimeout(function () { if (canShow()) trigger(); }, Math.max(promo.delay, 60000));
    }
  }

  function armWhenIdle() {
    if ('requestIdleCallback' in window) window.requestIdleCallback(arm, { timeout: 4000 });
    else window.setTimeout(arm, 1500);
  }

  if (document.readyState === 'complete') armWhenIdle();
  else window.addEventListener('load', armWhenIdle, { once: true });
}());

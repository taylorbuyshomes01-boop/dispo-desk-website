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
  } else if (isHome || isCalc || isAbout) {
    promo = {
      key: isCalc ? 'dd-promo-jv-calc' : 'dd-promo-jv',
      delay: isCalc ? 30000 : 5000,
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

    var cta = document.createElement('a');
    cta.className = 'promo-cta';
    cta.href = promo.href;
    cta.textContent = promo.cta;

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

  window.setTimeout(function () {
    if (!document.hidden) { show(); return; }
    document.addEventListener('visibilitychange', function onVisible() {
      if (document.hidden) return;
      document.removeEventListener('visibilitychange', onVisible);
      show();
    });
  }, promo.delay);
}());

/* Loads Google Analytics 4 (gtag.js) from the single ID in /js/site-config.js.
   Kept as an external file (not an inline snippet) because the site CSP uses script-src 'self'. */
(function () {
  'use strict';
  var cfg = window.DD_CONFIG || {};
  var id = cfg.ga4Id || '';
  if (!/^G-[A-Z0-9]{6,}$/.test(id) || id === 'G-XXXXXXXXXX') return;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', id);

  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
  document.head.appendChild(s);
}());

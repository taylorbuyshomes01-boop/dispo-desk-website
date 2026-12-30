/* Light/dark toggle for the calculator page. */
(function () {
  'use strict';
  var root = document.documentElement;
  var btn = document.getElementById('theme-toggle');
  if (!btn) return;
  var KEY = 'calc-theme';
  function current() { return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }
  function sync() { btn.setAttribute('aria-checked', current() === 'dark' ? 'true' : 'false'); }
  function apply(theme, save) {
    root.classList.add('calc-theme-anim');
    root.setAttribute('data-theme', theme);
    sync();
    if (save) { try { localStorage.setItem(KEY, theme); } catch (e) {} }
    window.setTimeout(function () { root.classList.remove('calc-theme-anim'); }, 260);
  }
  sync();
  btn.addEventListener('click', function () { apply(current() === 'dark' ? 'light' : 'dark', true); });
  window.addEventListener('storage', function (e) {
    if (e.key === KEY && (e.newValue === 'light' || e.newValue === 'dark')) apply(e.newValue, false);
  });
  /* Follow the system setting live until the visitor makes their own choice. */
  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: light)');
    var onChange = function (e) {
      var saved = null;
      try { saved = localStorage.getItem(KEY); } catch (err) {}
      if (saved !== 'light' && saved !== 'dark') apply(e.matches ? 'light' : 'dark', false);
    };
    if (mq.addEventListener) mq.addEventListener('change', onChange);
  }
})();

/* Applies the saved light/dark theme before first paint. Loaded blocking in <head>.
   First-time visitors (nothing saved) always start in light, regardless of the system setting. */
(function () {
  var theme = 'light';
  try {
    var saved = localStorage.getItem('calc-theme');
    if (saved === 'light' || saved === 'dark') theme = saved;
  } catch (e) { /* storage unavailable: stay light */ }
  document.documentElement.setAttribute('data-theme', theme);
})();

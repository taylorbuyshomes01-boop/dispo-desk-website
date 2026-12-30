/* Applies the saved (or system) light/dark theme before first paint. Loaded blocking in <head>. */
(function () {
  var theme = 'dark';
  try {
    var saved = localStorage.getItem('calc-theme');
    if (saved === 'light' || saved === 'dark') theme = saved;
    else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) theme = 'light';
  } catch (e) {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) theme = 'light';
  }
  document.documentElement.setAttribute('data-theme', theme);
})();

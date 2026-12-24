(function () {
  'use strict';
  var EMBED = 'https://www.youtube-nocookie.com/embed/';
  var ID_RE = /^[A-Za-z0-9_-]{11}$/;
  document.querySelectorAll('.yt-facade').forEach(function (box) {
    var link = box.querySelector('.yt-facade-link');
    var id = box.getAttribute('data-yt-id');
    if (!link || !ID_RE.test(id || '')) return;
    link.addEventListener('click', function (event) {
      event.preventDefault();
      var frame = document.createElement('iframe');
      frame.className = 'yt-facade-frame';
      frame.src = EMBED + id + '?autoplay=1&rel=0';
      frame.title = box.getAttribute('data-yt-title') || 'YouTube video';
      frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen';
      frame.setAttribute('allowfullscreen', '');
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      link.replaceWith(frame);
      frame.focus();
    });
  });
})();

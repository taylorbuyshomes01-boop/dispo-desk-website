/* Light / Dark theme switch. The saved choice is applied before first paint by the inline <head> script. */
(function () {
  var btn = document.getElementById('dr-theme-switch');
  if (!btn) return;
  var root = document.documentElement;
  function current() { return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }
  function sync() { btn.setAttribute('aria-checked', String(current() === 'dark')); }
  sync();
  btn.addEventListener('click', function () {
    var next = current() === 'dark' ? 'light' : 'dark';
    root.classList.add('dr-theme-anim');
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('dealroom-theme', next); } catch (e) {}
    sync();
    window.setTimeout(function () { root.classList.remove('dr-theme-anim'); }, 260);
  });
  window.addEventListener('storage', function (e) {
    if (e.key === 'dealroom-theme') { root.setAttribute('data-theme', e.newValue === 'light' ? 'light' : 'dark'); sync(); }
  });
})();

/* Deal Room chat: Server-Sent Events as a "something changed" signal, with 5s polling fallback.
   All message HTML is rendered (and escaped) on the server; visibility is enforced in the DB query. */
(function () {
  var panel = document.getElementById('chat');
  if (!panel) return;
  var feed = document.getElementById('dr-feed');
  var form = document.getElementById('dr-chat-form');
  var errBox = document.getElementById('dr-chat-error');
  var slug = panel.getAttribute('data-deal');
  var base = '/deal-room/' + encodeURIComponent(slug);
  var seen = {};
  var last = '';
  var pollTimer = null;
  var es = null;

  function nodes(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }
  Array.prototype.forEach.call(feed.querySelectorAll('.dr-msg'), function (li) {
    seen[li.getAttribute('data-id')] = true;
    var c = li.getAttribute('data-created'); if (c > last) last = c;
  });
  function toBottom() { feed.scrollTop = feed.scrollHeight; }
  toBottom();

  function addMessage(m) {
    if (seen[m.id]) return;
    seen[m.id] = true;
    var empty = feed.querySelector('.dr-empty'); if (empty) empty.remove();
    feed.appendChild(nodes(m.html));
    if (m.created_at > last) last = m.created_at;
    toBottom();
  }
  function fetchNew() {
    var url = base + '/messages.json' + (last ? '?after=' + encodeURIComponent(last) : '');
    return fetch(url, { credentials: 'same-origin', headers: { Accept: 'application/json' } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { if (d && d.messages) d.messages.forEach(addMessage); })
      .catch(function () {});
  }
  function startPolling() {
    if (pollTimer) return;
    pollTimer = setInterval(function () { if (!document.hidden) fetchNew(); }, 5000);
  }
  function startStream() {
    if (!window.EventSource) return startPolling();
    es = new EventSource(base + '/stream');
    es.addEventListener('update', function () { if (!document.hidden) fetchNew(); });
    es.onerror = function () { if (es.readyState === 2) { es.close(); es = null; startPolling(); } };
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) fetchNew(); });
  startStream();

  form.addEventListener('submit', function (e) {
    if (!window.fetch) return;
    e.preventDefault();
    errBox.classList.add('hidden'); errBox.classList.add('dr-hidden');
    var btn = form.querySelector('button[type=submit]'); btn.disabled = true;
    var body = new URLSearchParams(new FormData(form));
    fetch(base + '/messages', { method: 'POST', credentials: 'same-origin', headers: { Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (res) {
        btn.disabled = false;
        if (!res.ok) { errBox.textContent = res.d.error || 'Could not send.'; errBox.classList.remove('dr-hidden'); return; }
        addMessage(res.d);
        form.reset();
      })
      .catch(function () { btn.disabled = false; errBox.textContent = 'Network error. Please try again.'; errBox.classList.remove('dr-hidden'); });
  });
})();

/* Live Deal Board counters: refresh every 20s while the tab is visible. */
(function () {
  var strip = document.getElementById('dr-summary');
  if (!strip) return;
  function refresh() {
    if (document.hidden) return;
    fetch('/deal-room/master/summary.json', { credentials: 'same-origin', headers: { Accept: 'application/json' } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d) return;
        Array.prototype.forEach.call(strip.querySelectorAll('[data-counter]'), function (el) {
          var v = d[el.getAttribute('data-counter')];
          if (typeof v === 'number') el.textContent = v.toLocaleString('en-US');
        });
      }).catch(function () {});
  }
  setInterval(refresh, 20000);
  document.addEventListener('visibilitychange', refresh);
})();

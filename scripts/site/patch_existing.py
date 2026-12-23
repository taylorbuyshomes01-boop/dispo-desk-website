"""One-time (idempotent) patch of the hand-written pages:
  - new primary nav (adds Novations + Resources) and footer link row
  - CSP updates so GA4 can load (script-src / img-src / connect-src)
  - site-config.js + analytics.js on every page (form-helpers.js on form pages)
  - cache-bust css/js version numbers
Run from repo root: python3 scripts/site/patch_existing.py
"""
import glob
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
import lib  # noqa: E402

os.chdir(lib.ROOT)

GENERATED = set()
try:
    import build  # noqa: E402
    GENERATED = {p["file"] for p in build.all_pages()}
except Exception:
    pass

HREF_TO_KEY = {h: k for _, h, k in lib.NAV}
FORM_PAGES = {"partner-inquiry.html", "deals.html", "realtors.html"}


def patch_csp(s):
    def repl(m):
        val = m.group(2)
        if "googletagmanager" in val:
            return m.group(0)
        val = val.replace("script-src 'self'", "script-src 'self' " + lib.GA_SCRIPT)
        if "img-src" in val:
            val = re.sub(r"(img-src [^;]*)", lambda x: x.group(1) + " " + lib.GA_IMG, val, count=1)
        else:
            val += " img-src 'self' data: " + lib.GA_IMG + ";"
        if "connect-src 'none'" in val:
            val = val.replace("connect-src 'none'", "connect-src " + lib.GA_CONNECT)
        elif "connect-src" in val:
            val = re.sub(r"(connect-src [^;]*)", lambda x: x.group(1) + " " + lib.GA_CONNECT, val, count=1)
        else:
            val += " connect-src 'self' " + lib.GA_CONNECT + ";"
        return m.group(1) + val + m.group(3)
    return re.sub(r'(http-equiv="Content-Security-Policy"\s+content=")([^"]*)(")', repl, s, count=1)


def patch(path):
    s = open(path, encoding="utf-8").read()
    orig = s
    name = os.path.basename(path)

    s = patch_csp(s)

    # config + analytics (+ form helpers) before </head> / main.js
    if "/js/site-config.js" not in s:
        s = s.replace("</head>", '  <script src="/js/site-config.js?v=1"></script>\n  <script src="/js/analytics.js?v=1" defer></script>\n</head>', 1)
    if name in FORM_PAGES and "form-helpers.js" not in s:
        s = re.sub(r'(\s*)<script src="(?:/)?js/main\.js', r'\1<script src="/js/form-helpers.js?v=1"></script>\1<script src="/js/main.js', s, count=1)

    # nav (skip the calculators app shell)
    if '<header class="nav" id="nav">' in s:
        m = re.search(r'href="([^"]*)"\s+class="nav-link(?: nav-link-comp)? active"', s)
        active = HREF_TO_KEY.get(m.group(1), "") if m else ""
        if name == "comp-my-deal.html":
            active = "comp"
        s = re.sub(r'  ?<header class="nav" id="nav">[\s\S]*?</header>', lambda _: lib.nav_html(active), s, count=1)

    # footer link row
    if "footer-nav" not in s and '<div class="footer-bottom">' in s:
        s = s.replace('<div class="footer-bottom">', '<div class="footer-bottom">\n' + lib.footer_nav_html(), 1)

    # cache busting
    s = re.sub(r"styles\.css\?v=\d+", "styles.css?v=" + lib.CSS_VER, s)
    s = re.sub(r"main\.js\?v=\d+", "main.js?v=" + lib.JS_VER, s)
    s = re.sub(r"(?<![\w/.-])js/main\.js\b(?!\?)", "js/main.js?v=" + lib.JS_VER, s)

    if s != orig:
        open(path, "w", encoding="utf-8").write(s)
        return True
    return False


if __name__ == "__main__":
    changed = []
    for f in sorted(glob.glob("*.html")):
        if f in GENERATED or f == "404.html":
            continue
        if patch(f):
            changed.append(f)
    print("patched:", len(changed))
    for f in changed:
        print("  ", f)

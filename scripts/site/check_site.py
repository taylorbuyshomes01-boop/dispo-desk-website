"""Site audit: broken internal links/anchors/assets, unique title/meta/h1, canonical, JSON-LD validity,
FAQPage-only-with-visible-FAQ, sitemap coverage.   Usage: python3 scripts/site/check_site.py"""
import glob, html, json, os, re, sys
from html.parser import HTMLParser
from urllib.parse import urlparse, unquote

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
os.chdir(ROOT)
HOST = "https://www.godispodesk.com"

class P(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.links, self.assets, self.ids = [], [], set()
        self.title = None; self._t = False
        self.h1 = []; self._h1 = False; self._h1buf = ""
        self.meta = {}; self.canonical = None; self.ld = []; self._ld = False; self._ldbuf = ""
        self.imgs = []; self.faq_q = 0; self.h1count = 0; self._cur = None; self._h2 = False
    def handle_starttag(self, tag, a):
        a = dict(a)
        if "id" in a: self.ids.add(a["id"])
        if tag == "a" and a.get("href"): self.links.append(a["href"])
        if tag in ("img", "script", "source") and (a.get("src") or a.get("srcset")):
            if a.get("src"): self.assets.append(a["src"])
        if tag == "link" and a.get("href"):
            if a.get("rel") == "canonical": self.canonical = a["href"]
            elif a.get("rel") in ("stylesheet", "icon", "apple-touch-icon", "preload"): self.assets.append(a["href"])
        if tag == "img": self.imgs.append(a)
        if tag == "meta" and a.get("name"): self.meta[a["name"]] = a.get("content", "")
        if tag == "meta" and a.get("property"): self.meta["og:" + a["property"]] = a.get("content", "")
        if tag == "title": self._t = True; self.title = ""
        if tag == "h1": self._h1 = True; self._h1buf = ""; self.h1count += 1
        if tag == "script" and a.get("type") == "application/ld+json": self._ld = True; self._ldbuf = ""
        if "faq-q" in (a.get("class") or ""): self.faq_q += 1
        if tag == "summary": self.faq_q += 1
        self._cur = tag
    def handle_endtag(self, tag):
        if tag == "title": self._t = False
        if tag == "h1": self._h1 = False; self.h1.append(re.sub(r"\s+", " ", self._h1buf).strip())
        if tag == "script" and self._ld: self._ld = False; self.ld.append(self._ldbuf)
    def handle_data(self, d):
        if self._cur == "h2" and re.search(r"faq|frequently asked", d, re.I): self.faq_q += 1
        if self._t: self.title += d
        if self._h1: self._h1buf += d
        if self._ld: self._ldbuf += d

def resolve(path):
    path = unquote(path.split("#")[0].split("?")[0])
    if path in ("", "/"): return "index.html"
    p = path.lstrip("/")
    for c in (p, p + ".html", os.path.join(p, "index.html")):
        if os.path.isfile(c): return c
    return None

pages = sorted(f for f in glob.glob("**/*.html", recursive=True) if not f.startswith(("node_modules/", "server/")))
data = {}
for f in pages:
    pr = P(); pr.feed(open(f, encoding="utf-8").read()); data[f] = pr
errs, warns = [], []
def E(m): errs.append(m)
def W(m): warns.append(m)

seen = {"title": {}, "meta": {}, "h1": {}}
for f, pr in data.items():
    if f in ("404.html",): continue
    t = (pr.title or "").strip(); d = pr.meta.get("description", "").strip(); h = pr.h1[0] if pr.h1 else ""
    if not t: E(f"{f}: missing <title>")
    if not d: E(f"{f}: missing meta description")
    if len(pr.h1) != 1: E(f"{f}: has {len(pr.h1)} <h1>")
    for k, v in (("title", t), ("meta", d), ("h1", h.lower())):
        if v: seen[k].setdefault(v, []).append(f)
    if len(d) > 165: W(f"{f}: meta description {len(d)} chars")
    if len(t) > 70: W(f"{f}: title {len(t)} chars")
    # canonical
    want = HOST + "/" + re.sub(r"(index)?\.html$", "", f).rstrip("/") if f != "index.html" else HOST + "/"
    if pr.canonical != want and not f.startswith("calculators"): 
        if pr.canonical != want: E(f"{f}: canonical {pr.canonical!r} != {want!r}")
    # JSON-LD
    types = []
    for b in pr.ld:
        try:
            j = json.loads(b)
        except Exception as e:
            E(f"{f}: invalid JSON-LD ({e})"); continue
        nodes = j.get("@graph", [j]) if isinstance(j, dict) else j
        for n in nodes: types.append(n.get("@type"))
    if "FAQPage" in types and pr.faq_q == 0: E(f"{f}: FAQPage schema but no visible FAQ")
    if "RealEstateAgent" in types: E(f"{f}: RealEstateAgent schema present")
    for im in pr.imgs:
        if not (im.get("width") and im.get("height")) and "logo" not in (im.get("src") or ""): W(f"{f}: <img {im.get('src')}> lacks width/height")
for k, m in seen.items():
    for v, fs in m.items():
        if len(fs) > 1: E(f"duplicate {k}: {v[:70]!r} in {fs}")

# links
for f, pr in data.items():
    for href in pr.links + pr.assets:
        if href.startswith(("mailto:", "tel:", "javascript:", "data:", "//")): continue
        u = urlparse(href)
        if u.scheme in ("http", "https"):
            if u.netloc.endswith("godispodesk.com"): href = u.path or "/"
            else: continue
        if href.startswith("#"):
            if href[1:] and href[1:] not in pr.ids: W(f"{f}: dead anchor {href}")
            continue
        base = href
        if not base.startswith("/"):
            base = "/" + os.path.normpath(os.path.join(os.path.dirname(f), base)).replace("\\", "/")
        tgt = resolve(base)
        if tgt is None: E(f"{f}: broken link {href}"); continue
        frag = urlparse(href).fragment
        if frag and tgt.endswith(".html") and tgt != "calculators.html" and frag not in data.get(tgt, P()).ids: W(f"{f}: anchor #{frag} not found in {tgt}")
        if href.rstrip("/") != href and href != "/" and tgt.endswith(".html") and urlparse(href).scheme == "": W(f"{f}: trailing-slash internal link {href}")

# sitemap
sm = open("sitemap.xml").read()
locs = re.findall(r"<loc>([^<]+)</loc>", sm)
for l in locs:
    if resolve(urlparse(l).path) is None: E(f"sitemap: {l} has no file")
inmap = {urlparse(l).path.rstrip("/") or "/" for l in locs}
for f in data:
    if f in ("404.html",): continue
    p = "/" + re.sub(r"(index)?\.html$", "", f).rstrip("/") if f != "index.html" else "/"
    if p not in inmap: W(f"not in sitemap: {p}")

print(f"pages checked: {len(data)}")
for w in warns: print("WARN ", w)
for e in errs: print("ERROR", e)
print(f"{len(errs)} errors, {len(warns)} warnings")
sys.exit(1 if errs else 0)

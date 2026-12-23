"""Writes sitemap.xml, llms.txt and _redirects from the current page set.   python3 scripts/site/finalize.py"""
import glob, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
import lib, build

os.chdir(lib.ROOT)
SITE = lib.SITE
TODAY = lib.BUILD_DATE

# ---------------------------------------------------------------- sitemap
old = open("sitemap.xml").read()
old_meta = {m.group(1): (m.group(2), m.group(3)) for m in re.finditer(
    r"<loc>([^<]+)</loc>\s*(?:<lastmod>([^<]*)</lastmod>)?\s*(?:<priority>([^<]*)</priority>)?", old)}

def prio(path):
    if path == "/": return "1.0"
    if path in ("/jv", "/novations", "/resources", "/about"): return "0.9"
    if path in ("/calculators", "/realtors", "/blog", "/market-report", "/partnerships", "/how-to-jv-a-novation"): return "0.8"
    if path.startswith(("/novations/", "/jv/")): return "0.8"
    if path.startswith("/resources/"): return "0.7"
    return old_meta.get(SITE + path, ("", "0.7"))[1] or "0.7"

# existing pages we touched get today's date; market-report uses its on-page "last updated" date
CHANGED = {"/", "/jv", "/realtors", "/calculators", "/how-to-jv-a-novation", "/deals", "/partner-inquiry", "/blog"}
entries = {}
for f in sorted(glob.glob("*.html")) + sorted(glob.glob("*/*.html")):
    if f in ("404.html",) or f.startswith(("node_modules/", "server/")): continue
    path = "/" if f == "index.html" else "/" + re.sub(r"\.html$", "", f)
    prev = old_meta.get(SITE + path, ("", ""))[0]
    lm = prev or TODAY
    if path in CHANGED or f in {p["file"] for p in build.all_pages()}: lm = TODAY
    if path == "/market-report": lm = "2026-12-19"
    entries[path] = lm
order = ["/", "/about", "/jv", "/novations", "/resources", "/calculators", "/realtors", "/market-report"]
paths = order + sorted(p for p in entries if p not in order)
xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
for p in paths:
    if p not in entries: continue
    xml += ["  <url>", f"    <loc>{SITE}{p if p != '/' else '/'}</loc>", f"    <lastmod>{entries[p]}</lastmod>", f"    <priority>{prio(p)}</priority>", "  </url>"]
xml.append("</urlset>")
open("sitemap.xml", "w").write("\n".join(xml) + "\n")
print("sitemap urls:", len(entries))

# ---------------------------------------------------------------- _redirects
pages = build.all_pages()
rewrites = []
for p in pages:
    rewrites.append((p["path"], "/" + p["file"]))
existing = [
    ("/about", "/about.html"), ("/jv", "/jv.html"), ("/partnerships", "/partnerships.html"),
    ("/partner-inquiry", "/partner-inquiry.html"), ("/collaboration-intake", "/collaboration-intake.html"),
    ("/blog", "/blog.html"), ("/comp-my-deal", "/comp-my-deal.html"), ("/calculators", "/calculators.html"),
    ("/market-report", "/market-report.html"), ("/realtors", "/realtors.html"),
]
w = max(len(a) for a, _ in existing + rewrites) + 2
lines = ["# Dispo Desk static routing (Render / Netlify-style rules). Order matters: 301s first, then clean-URL rewrites.",
         "", "# --- Retired URL consolidated into the Novations hub (zero cannibalization) ---",
         "/wholesale-vs-novation-vs-wholetail".ljust(w) + " /novations/vs-wholesale 301",
         "/wholesale-vs-novation-vs-wholetail.html".ljust(w) + " /novations/vs-wholesale 301",
         "/wholesale-vs-novation-vs-wholetail/".ljust(w) + " /novations/vs-wholesale 301",
         "", "# --- Duplicate home URL ---", "/index.html".ljust(w) + " / 301", "", "# --- Trailing-slash duplicates -> canonical no-slash URLs (301) ---"]
slash = sorted({a for a, _ in existing} | {p["path"] for p in pages} | {"/" + re.sub(r"\.html$", "", f) for f in glob.glob("*.html") if f not in ("index.html", "404.html")})
for a in slash:
    lines.append((a + "/").ljust(w) + " " + a + " 301")
lines += ["", "# --- Clean-URL rewrites (200) for hand-written pages ---"]
for a, b in existing:
    lines.append(a.ljust(w) + " " + b + " 200")
lines += ["", "# --- Clean-URL rewrites (200) for generated hub pages ---"]
for a, b in rewrites:
    lines.append(a.ljust(w) + " " + b + " 200")
open("_redirects", "w").write("\n".join(lines) + "\n")
print("redirect rules written")

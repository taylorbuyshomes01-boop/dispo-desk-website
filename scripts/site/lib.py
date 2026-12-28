"""Shared helpers for generating Dispo Desk static pages.

Run `python3 scripts/site/build.py` from the repo root to (re)generate every page this
generator owns. Existing hand-written pages are NOT touched by the generator.
"""
import html
import json
import os

SITE = "https://www.godispodesk.com"
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
CSS_VER = "93"
JS_VER = "61"
BUILD_DATE = "2026-12-22"

CALENDLY = "https://calendly.com/thedispojoe/30min"

GA_SCRIPT = "https://www.googletagmanager.com"
GA_IMG = "https://www.google-analytics.com https://*.google-analytics.com https://*.googletagmanager.com"
GA_CONNECT = "https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com"

# (label, href, key)
NAV = [
    ("Home", "/", "home"),
    ("About", "/about", "about"),
    ("JV", "/jv", "jv"),
    ("Novations", "/novations", "novations"),
    ("Resources", "/resources", "resources"),
    ("Partner Intake", "/collaboration-intake", "intake"),
    ("Join Our Buyers List", "/buyers", "buyers"),
    ("Realtors", "/realtors", "realtors"),
    ("Scale Your Business", "/partnerships", "partnerships"),
    ("Blog", "/blog", "blog"),
    ("Comp My Deal", "/comp-my-deal", "comp"),
    ("Calculators", "/calculators", "calculators"),
    ("Market Report", "/market-report", "market"),
]

FOOTER_LINKS = [
    ("JV", "/jv"), ("Novations", "/novations"), ("Resources", "/resources"),
    ("Calculators", "/calculators"), ("Realtors", "/realtors"), ("Blog", "/blog"),
    ("Market Report", "/market-report"), ("About", "/about"),
]

ORG_ID = SITE + "/#organization"
ORG_NODE = {
    "@type": "Organization",
    "@id": ORG_ID,
    "name": "Dispo Desk",
    "alternateName": "LSC Home Investments",
    "url": SITE + "/",
    "logo": SITE + "/images/logo.png",
    "founder": {"@type": "Person", "name": "Joey Zawacki", "alternateName": "Dispo Joe"},
    "areaServed": "United States",
    "address": {"@type": "PostalAddress", "addressLocality": "Macon", "addressRegion": "GA", "addressCountry": "US"},
    "sameAs": ["https://www.youtube.com/@GoDispoDesk", "https://www.skool.com/dispo-desk-marketplace", "https://www.facebook.com/profile.php?id=61593679534890"],
    "knowsAbout": ["Wholesale JV dispositions", "Real estate novations", "Creative finance"],
}


def esc(s):
    return html.escape(s, quote=True)


def strip_tags(s):
    import re
    s = re.sub(r"<[^>]+>", "", s)
    return html.unescape(s)


def csp(connect_extra=""):
    connect = "'self'"
    if connect_extra:
        connect += " " + connect_extra
    connect += " " + GA_CONNECT
    return ("default-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; "
            "img-src 'self' data: " + GA_IMG + "; script-src 'self' " + GA_SCRIPT + "; connect-src " + connect + ";")


def nav_html(active):
    items = []
    for label, href, key in NAV:
        cls = "nav-link"
        if key == "comp":
            cls += " nav-link-comp"
        cur = ""
        if key == active:
            cls += " active"
            cur = ' aria-current="page"'
        items.append((label, href, cls, cur))
    desktop = "\n".join(f'          <li><a href="{h}" class="{c}"{cu}>{esc(l)}</a></li>' for l, h, c, cu in items)
    mobile = "\n".join(f'      <a href="{h}" class="{c}"{cu}>{esc(l)}</a>' for l, h, c, cu in items)
    return f'''  <header class="nav" id="nav">
    <div class="nav-inner">
      <a href="/" class="nav-logo" aria-label="Dispo Desk Home">
        <img src="/images/logo.png" alt="Dispo Desk Logo" class="nav-logo-img" width="42" height="42">
        <div class="nav-logo-text">
          <span class="nav-logo-main">Dispo Desk</span>
          <span class="nav-logo-sub">Your Profits Partner</span>
        </div>
      </a>
      <nav aria-label="Primary navigation">
        <ul class="nav-links">
{desktop}
          <li><a href="https://dealroom.godispodesk.com/deal-room" class="nav-login">Deal Room Login</a></li>
          <li>
            <a href="https://www.skool.com/dispo-desk-marketplace" target="_blank" rel="noopener noreferrer" class="nav-cta">Join Our Community</a>
          </li>
        </ul>
      </nav>
      <button class="nav-hamburger" id="hamburger" aria-label="Toggle navigation menu" aria-expanded="false">
        <span></span>
        <span></span>
        <span></span>
      </button>
    </div>
    <nav class="nav-mobile" id="nav-mobile" aria-label="Mobile navigation">
{mobile}
      <a href="https://dealroom.godispodesk.com/deal-room" class="btn btn-outline nav-login-mobile">Deal Room Login</a>
      <a href="https://www.skool.com/dispo-desk-marketplace" target="_blank" rel="noopener noreferrer" class="btn btn-primary">Join Our Community</a>
    </nav>
  </header>'''


def footer_nav_html():
    links = "\n".join(f'        <a href="{h}">{esc(l)}</a>' for l, h in FOOTER_LINKS)
    return f'''      <nav class="footer-nav" aria-label="Footer navigation">
{links}
      </nav>'''


def footer_html():
    return f'''  <footer class="footer" aria-label="Site footer">
    <div class="footer-bottom">
{footer_nav_html()}
      <p class="footer-follow"><a href="https://www.facebook.com/profile.php?id=61593679534890" target="_blank" rel="noopener noreferrer">Follow Us on Facebook</a> <span aria-hidden="true">&middot;</span> <a href="https://www.youtube.com/@GoDispoDesk" target="_blank" rel="noopener noreferrer">YouTube</a></p>
      <p class="footer-copy">&copy; 2026 Dispo Desk / LSC Home Investments. All rights reserved. &mdash; Faith guides everything.</p>
      <div class="footer-values" aria-label="Core values">
        <span class="footer-value">&#10013;&#xFE0E; Faith</span>
        <span class="footer-value">&#9825;&#xFE0E; Family</span>
        <span class="footer-value">&#9733;&#xFE0E; Freedom</span>
      </div>
    </div>
  </footer>'''


# ---------------------------------------------------------------- schema
def breadcrumb_node(url, crumbs):
    """crumbs: list of (name, path) ending with the current page."""
    items = []
    for i, (name, path) in enumerate(crumbs, 1):
        items.append({"@type": "ListItem", "position": i, "name": name, "item": SITE + (path if path != "/" else "/")})
    return {"@type": "BreadcrumbList", "@id": url + "#breadcrumb", "itemListElement": items}


def faq_node(url, faqs):
    return {
        "@type": "FAQPage", "@id": url + "#faq",
        "mainEntity": [
            {"@type": "Question", "name": strip_tags(q),
             "acceptedAnswer": {"@type": "Answer", "text": strip_tags(a)}}
            for q, a in faqs
        ],
    }


def schema_graph(p):
    url = SITE + p["path"]
    graph = [ORG_NODE]
    kind = p.get("schema", "Article")
    desc = p["meta"]
    if kind == "Service":
        graph.append({
            "@type": "Service", "@id": url + "#service", "name": p.get("service_name", strip_tags(p["h1"])),
            "serviceType": p.get("service_type", "Real estate disposition partnership"),
            "description": desc, "url": url,
            "provider": {"@id": ORG_ID}, "areaServed": "United States",
        })
    elif kind == "Article":
        graph.append({
            "@type": "Article", "@id": url + "#article", "headline": strip_tags(p["h1"]),
            "description": desc, "url": url, "mainEntityOfPage": url,
            "author": {"@type": "Person", "name": "Joey Zawacki", "alternateName": "Dispo Joe"},
            "publisher": {"@id": ORG_ID},
            "image": SITE + "/images/og-image.png",
            "datePublished": p.get("published", BUILD_DATE), "dateModified": p.get("modified", BUILD_DATE),
        })
    graph.append(breadcrumb_node(url, p["crumbs"]))
    if p.get("faqs"):
        graph.append(faq_node(url, p["faqs"]))
    return {"@context": "https://schema.org", "@graph": graph}


# ---------------------------------------------------------------- components
def faq_html(faqs, heading="Frequently Asked Questions", anchor=False):
    items = "\n".join(
        f'<div class="faq-item"><h3 class="faq-q">{q}</h3><div class="faq-a"><p>{a}</p></div></div>' for q, a in faqs
    )
    idattr = ' id="faq"' if anchor else ''
    return f'<h2{idattr}>{heading}</h2>\n<div class="faq-list faq-list--open">\n{items}\n</div>'


def cards(items):
    """items: (title, desc, href[, cta])"""
    out = []
    for it in items:
        title, desc, href = it[0], it[1], it[2]
        cta = it[3] if len(it) > 3 else "Read more &rarr;"
        out.append(f'<a class="link-card" href="{href}"><h3 class="link-card-title">{title}</h3><p class="link-card-desc">{desc}</p><span class="link-card-cta">{cta}</span></a>')
    return '<div class="link-grid">\n' + "\n".join(out) + "\n</div>"


def callout(inner):
    return f'<div class="callout">{inner}</div>'


def toc(entries):
    lis = "".join(f'<li><a href="#{i}">{t}</a></li>' for i, t in entries)
    return f'<nav class="toc" aria-label="On this page"><p class="toc-title">On this page</p><ol>{lis}</ol></nav>'


def cta_box(lead, buttons, bullets=None):
    btns = "".join(
        f'<a href="{h}" class="btn {"btn-primary" if i == 0 else "btn-outline"} btn-lg"' +
        (' target="_blank" rel="noopener noreferrer"' if h.startswith("http") else "") + f'>{t}</a>'
        for i, (t, h) in enumerate(buttons)
    )
    return f'''<div class="article-cta">
<p class="muted-body mb-lg">{lead}</p>
<div class="cta-btns cta-btns-left">{btns}</div>
</div>'''


def disclaimer(extra=""):
    return ('<p class="article-disclaimer">Educational overview only; not legal, tax or financial advice. Splits, fees and obligations are governed by '
            'your signed agreements. Rules vary by state, so have a real estate attorney licensed where the property sits review any contract. '
            + extra + '</p>')


def head_html(p):
    url = SITE + p["path"]
    og_type = "article" if p.get("schema", "Article") == "Article" else "website"
    title = esc(p["title"])
    meta = esc(p["meta"])
    og_title = esc(p.get("og_title", p["title"]))
    graph = json.dumps(schema_graph(p), indent=2, ensure_ascii=False)
    extra_head = p.get("extra_head", "")
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <link rel="icon" type="image/png" href="/favicon.png">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="{csp(p.get("connect", ""))}">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <meta name="description" content="{meta}">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <meta property="og:title" content="{og_title}">
  <meta property="og:description" content="{meta}">
  <meta property="og:image" content="{SITE}/images/og-image.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:url" content="{url}">
  <meta property="og:type" content="{og_type}">
  <meta property="og:site_name" content="Dispo Desk">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{og_title}">
  <meta name="twitter:description" content="{meta}">
  <meta name="twitter:image" content="{SITE}/images/og-image.png">
  <title>{title}</title>
  <link rel="canonical" href="{url}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Oswald:wght@400;500;600;700&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/css/styles.css?v={CSS_VER}">
{extra_head}  <script type="application/ld+json">
{graph}
  </script>
  <script src="/js/site-config.js?v=1"></script>
  <script src="/js/analytics.js?v=1" defer></script>
</head>'''


def render_page(p):
    crumbs = p["crumbs"]
    bc = ['<a href="/">Home</a>']
    for name, path in crumbs[1:-1]:
        bc.append(f'<span aria-hidden="true">/</span> <a href="{path}">{esc(name)}</a>')
    bc.append(f'<span aria-hidden="true">/</span> {esc(crumbs[-1][0])}')
    breadcrumb = " ".join(bc)
    label = f'<div class="section-label-wrap"><span class="section-label">{p["label"]}</span></div>' if p.get("label") else ""
    lead = f'<p class="muted-body mt-sm max-w-620">{p["lead"]}</p>' if p.get("lead") else ""
    dek = f'<p class="article-dek">{p["dek"]}</p>' if p.get("dek") else ""
    scripts = p.get("scripts", [])
    script_tags = "\n".join(f'  <script src="{s}"></script>' for s in scripts)
    body = p["body"]
    return f'''{head_html(p)}
<body>

{nav_html(p.get("active", ""))}

  <main>
    <div class="page-hero">
      <div class="page-hero-inner">
        <p class="page-hero-breadcrumb">{breadcrumb}</p>
        {label}
        <h1>{p["h1"]}</h1>
        {lead}
      </div>
    </div>

    <article class="article-section">
      <div class="article-inner article-inner-wide">
        {dek}
        <div class="article-body">
{body}
        </div>
      </div>
    </article>
  </main>

{footer_html()}

  <script src="/js/main.js?v={JS_VER}"></script>
{script_tags}
</body>
</html>
'''


def write_page(p):
    rel = p["file"]
    full = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    out = render_page(p)
    with open(full, "w", encoding="utf-8") as f:
        f.write(out)
    return out


def word_count(body):
    import re
    t = strip_tags(re.sub(r"<(script|style)[\s\S]*?</\1>", "", body))
    return len(t.split())

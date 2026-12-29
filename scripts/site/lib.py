"""Shared helpers for generating Dispo Desk static pages.

Run `python3 scripts/site/build.py` from the repo root to (re)generate every page this
generator owns. Existing hand-written pages are NOT touched by the generator.
"""
import html
import json
import os

SITE = "https://www.godispodesk.com"
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
CSS_VER = "95"
JS_VER = "63"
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
    ("Home", "/"), ("JV", "/jv"), ("Comp My Deal", "/comp-my-deal"), ("Novations", "/novations"),
    ("Realtors", "/realtors"), ("Resources", "/resources"), ("Calculators", "/calculators"),
    ("ARV Guide", "/how-to-calculate-arv"), ("State Laws 2026", "/state-wholesale-regulations-2026"),
    ("Blog", "/blog"), ("Market Report", "/market-report"), ("About", "/about"),
    ("Partner Intake", "/collaboration-intake"), ("Buyers List", "/buyers"),
    ("Scale Your Business", "/partnerships"), ("Deal Room", "https://dealroom.godispodesk.com/deal-room"),
    ("Community", "https://www.skool.com/dispo-desk-marketplace"),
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


NAV_GROUPS = [
    ("Wholesalers", [
        ("Submit a JV Deal", "Send us your wholesale contract", "/jv", "i-send", False),
        ("Comp My Deal", "Get comps pulled on your deal", "/comp-my-deal", "i-search", False),
        ("Deal Room", "Track your live JV deals", "https://dealroom.godispodesk.com/deal-room", "i-key", False),
    ]),
    ("Realtors", [
        ("Novation Partnerships", "Partner with us on listings", "/realtors", "i-handshake", False),
        ("How Novations Work", "The novation process, step by step", "/novations", "i-flow", False),
        ("Partner Guide", "JV novation partner guide", "/resources/jv-novation-partner-guide", "i-book", False),
    ]),
    ("Calculators & Resources", [
        ("Deal Calculators", "Run MAO, flip, rental and novation numbers", "/calculators", "i-calc", False),
        ("ARV Guide", "How to calculate ARV and comp it right", "/how-to-calculate-arv", "i-pin", False),
        ("State Laws 2026", "Wholesaler rules, state by state", "/state-wholesale-regulations-2026", "i-scale", False),
        ("Free Templates", "Guides, checklists and templates", "/resources", "i-file", False),
    ]),
    ("Community", [
        ("Skool", "Join the Dispo Desk community", "https://www.skool.com/dispo-desk-marketplace", "i-people", True),
        ("About Dispo Joe", "Meet the team behind Dispo Desk", "/about", "i-user", False),
    ]),
]


def _ext(new_tab):
    return ' target="_blank" rel="noopener noreferrer"' if new_tab else ""


def nav_html(active=""):
    """One identical header for every page (the active tab is highlighted by js/main.js)."""
    tabs = []
    mobile = []
    for gi, (name, rows) in enumerate(NAV_GROUPS):
        gid = "dd-" + "".join(ch for ch in name.lower().replace(" & ", "-") if ch.isalnum() or ch == "-")
        r_html = "\n".join(
            f'''            <a class="nav-row" href="{h}"{_ext(nt)}>
              <svg class="nav-ico" aria-hidden="true" focusable="false"><use href="/images/nav-icons.svg#{ic}"/></svg>
              <span class="nav-row-text"><strong>{esc(l)}</strong><small>{esc(d)}</small></span>
              <span class="nav-row-arrow" aria-hidden="true">&rarr;</span>
            </a>''' for l, d, h, ic, nt in rows)
        tabs.append(f'''          <li class="nav-dd">
            <button type="button" class="nav-tab" aria-expanded="false" aria-haspopup="true" aria-controls="{gid}">{esc(name)}<svg class="nav-chev" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
            <div class="nav-panel" id="{gid}">
              <p class="nav-panel-head">{esc(name)}</p>
{r_html}
            </div>
          </li>''')
        m_rows = "\n".join(f'            <a class="nav-m-link" href="{h}"{_ext(nt)}>{esc(l)}<small>{esc(d)}</small></a>' for l, d, h, ic, nt in rows)
        mobile.append(f'''      <div class="nav-m-group">
        <button type="button" class="nav-m-toggle" aria-expanded="false" aria-controls="m-{gid}">{esc(name)}<svg class="nav-chev" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <div class="nav-m-panel" id="m-{gid}" hidden>
{m_rows}
        </div>
      </div>''')
    tabs_s = "\n".join(tabs)
    mob_s = "\n".join(mobile)
    return f'''  <header class="nav" id="nav">
    <div class="nav-inner">
      <a href="/" class="nav-logo" aria-label="Dispo Desk Home">
        <img src="/images/logo.png" alt="Dispo Desk Logo" class="nav-logo-img" width="42" height="42">
        <div class="nav-logo-text">
          <span class="nav-logo-main">Dispo Desk</span>
          <span class="nav-logo-sub">Your Profits Partner</span>
        </div>
      </a>
      <nav class="nav-main" aria-label="Primary navigation">
        <ul class="nav-tabs">
{tabs_s}
        </ul>
        <span class="nav-divider" aria-hidden="true"></span>
        <div class="nav-actions">
          <a href="/comp-my-deal" class="nav-btn nav-btn-outline">Comp My Deal</a>
          <a href="/jv" class="nav-btn nav-btn-solid">Submit a Deal</a>
        </div>
      </nav>
      <a href="/jv" class="nav-btn nav-btn-solid nav-submit-mobile">Submit a Deal</a>
      <button class="nav-hamburger" id="hamburger" aria-label="Toggle navigation menu" aria-expanded="false" aria-controls="nav-mobile">
        <span></span>
        <span></span>
        <span></span>
      </button>
    </div>
    <nav class="nav-mobile" id="nav-mobile" aria-label="Mobile navigation">
      <div class="nav-m-actions">
        <a href="/jv" class="nav-btn nav-btn-solid">Submit a Deal</a>
        <a href="/comp-my-deal" class="nav-btn nav-btn-outline">Comp My Deal</a>
      </div>
{mob_s}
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

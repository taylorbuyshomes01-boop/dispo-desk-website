"""Phase 2 edits to existing core pages (titles, metas, H1s, schema, added sections).
Idempotent: each page edit is skipped if its marker is already present.
Run from repo root: python3 scripts/site/patch_core.py
"""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
import lib  # noqa: E402
from lib import esc  # noqa: E402
import content_jv_page  # noqa: E402

os.chdir(lib.ROOT)


def read(p):
    return open(p, encoding="utf-8").read()


def write(p, s):
    open(p, "w", encoding="utf-8").write(s)


def set_meta(s, title, meta, og_title=None):
    og_title = og_title or title
    s = re.sub(r"<title>[^<]*</title>", lambda m: f"<title>{esc(title)}</title>", s, count=1)
    s = re.sub(r'<meta name="description"\s+content="[^"]*">', lambda m: f'<meta name="description" content="{esc(meta)}">', s, count=1)
    s = re.sub(r'<meta property="og:title"\s+content="[^"]*">', lambda m: f'<meta property="og:title" content="{esc(og_title)}">', s, count=1)
    s = re.sub(r'<meta property="og:description"\s+content="[^"]*">', lambda m: f'<meta property="og:description" content="{esc(meta)}">', s, count=1)
    s = re.sub(r'<meta name="twitter:title"\s+content="[^"]*">', lambda m: f'<meta name="twitter:title" content="{esc(og_title)}">', s, count=1)
    s = re.sub(r'<meta name="twitter:description"\s+content="[^"]*">', lambda m: f'<meta name="twitter:description" content="{esc(meta)}">', s, count=1)
    return s


def ld(graph):
    return '<script type="application/ld+json">\n' + json.dumps(graph, indent=2, ensure_ascii=False) + "\n  </script>"


def replace_all_ld(s, new_block):
    """Replace every JSON-LD block with a single new one."""
    first = True

    def repl(m):
        nonlocal first
        if first:
            first = False
            return new_block
        return ""
    return re.sub(r'[ \t]*<script type="application/ld\+json">[\s\S]*?</script>\n?', repl, s)


def graph_for(path, meta, kind, h1, crumbs, faqs=None, service_name=None, service_type=None):
    p = {"path": path, "meta": meta, "schema": kind, "h1": h1, "crumbs": crumbs, "faqs": faqs or []}
    if service_name:
        p["service_name"] = service_name
    if service_type:
        p["service_type"] = service_type
    return lib.schema_graph(p)


# ------------------------------------------------------------------ /jv
def patch_jv():
    p = "jv.html"
    s = read(p)
    if 'id="jv-process"' in s:
        print("jv: already patched")
        return
    title = "JV Dispo Partner for Wholesalers: Submit Your Deal | Dispo Desk"
    meta = "Need a JV dispo partner? Submit your wholesale deal to Dispo Desk. Transparent 50/50 and 60/40 splits, nationwide buyers, review within 24 hours."
    s = set_meta(s, title, meta)
    s = s.replace('<h1>SUBMIT YOUR <span class="text-gold">DEAL</span></h1>',
                  '<h1>JV DISPO PARTNER FOR WHOLESALERS: <span class="text-gold">SUBMIT YOUR DEAL</span></h1>')
    g = graph_for("/jv", meta, "Service", "JV Dispo Partner for Wholesalers: Submit Your Deal",
                  [("Home", "/"), ("JV Dispo Partner", "/jv")], content_jv_page.JV_FAQS,
                  service_name="Nationwide JV Dispo Partnership for Wholesalers",
                  service_type="Real estate joint-venture dispositions, novations and cash assignments")
    s = replace_all_ld(s, ld(g))
    marker = "    <!-- ═══════════════════════ BOTTOM CTA ═══════════════════════ -->"
    assert marker in s
    s = s.replace(marker, content_jv_page.jv_extra_html() + "\n" + marker, 1)
    # keep the JS-injected hero text reading naturally: link up to the playbook
    s = s.replace('<link rel="stylesheet" href="css/styles.css', '<link rel="stylesheet" href="/css/styles.css') if 'href="css/styles.css' in s else s
    write(p, s)
    print("jv: patched")


# ------------------------------------------------------------------ /realtors
REALTOR_FAQS = [
    ("What is the Dispo Desk novation-friendly realtor network?",
     "It is a group of real estate agents who are open to partnering with Dispo Desk on novations, a structure where the home is marketed on the open market under an agreement with the seller. "
     "You tell us where you are licensed and where you can provide a walkthrough and CMA within 24&ndash;48 hours, and we reach out when there may be a fit. "
     "Read the full explanation in our <a href=\"/novations/for-realtors\">novations for realtors guide</a>."),
    ("Do I keep the listing and my commission?",
     "Novations are built around the listing. We do not replace agents; we partner with them. The listing role and your compensation are discussed and documented for each opportunity before we move forward. "
     "More detail is on our <a href=\"/novations/realtor-commission-and-mls\">realtor commissions and MLS page</a>."),
    ("What is the difference between a market-ready and a repair novation?",
     "A market-ready novation is a home that can go to market without major repairs. A repair novation is a home that needs work first; on opportunities we approve together, we may fund agreed repairs to prepare it for its potential market value. "
     "Either way, the repair scope, funding, listing role and compensation are agreed up front."),
    ("Who handles the closing?",
     "We work with a vetted novation-friendly title company or attorney, subject to the needs of the transaction and local requirements. The form asks which title company or attorney you have vetted and closed deals with so we can factor your preferences in."),
    ("Will my information be shown in a public directory?",
     "No. Your information is for the Dispo Desk team and will not be displayed in a public directory."),
    ("Do I need novation experience to join?",
     "The form asks how many novations you have closed and about your experience so we understand your background. Tell us honestly where you are; if you are new to the structure, start with our <a href=\"/novations\">complete guide to real estate novations</a>."),
]


def patch_realtors():
    p = "realtors.html"
    s = read(p)
    if 'id="realtor-faq-heading"' in s:
        print("realtors: already patched")
        return
    title = "Novation-Friendly Realtor Network: Partner on Listings | Dispo Desk"
    meta = "Join the Dispo Desk network of novation-friendly agents. Share your markets and partner on market-ready and repair novations."
    s = set_meta(s, title, meta)
    s = s.replace("<h1>LET&rsquo;S WORK <span class=\"text-gold\">TOGETHER</span></h1>",
                  "<h1>JOIN OUR <span class=\"text-gold\">NOVATION-FRIENDLY</span> REALTOR NETWORK</h1>")
    s = s.replace('<p class="muted-body mt-sm max-w-620">Join our network of novation-friendly agents. Tell us where you work, your experience, and who you trust to close.</p>',
                  '<p class="muted-body mt-sm max-w-620">Share your markets and partner with us on market-ready and repair novations. Tell us where you work, your experience, and who you trust to close. New to the structure? Read <a href="/novations/for-realtors">novations for realtors</a> first.</p>')
    g = graph_for("/realtors", meta, "Service", "Join Our Novation-Friendly Realtor Network",
                  [("Home", "/"), ("Realtor Network", "/realtors")], REALTOR_FAQS,
                  service_name="Novation-Friendly Realtor Network",
                  service_type="Real estate agent partnership for novation listings")
    block = ld(g)
    s = s.replace("</head>", "  " + block + "\n</head>", 1) if "application/ld+json" not in s else replace_all_ld(s, block)
    # cross-link section + visible FAQs, placed before the intake form
    faq_items = "\n".join(
        f'          <div class="faq-item"><h3 class="faq-q">{q}</h3><div class="faq-a"><p>{a}</p></div></div>' for q, a in REALTOR_FAQS)
    section = f'''    <section class="section" aria-labelledby="realtor-faq-heading">
      <div class="container">
        <div class="section-header centered"><div class="section-label-wrap"><span class="section-label">Agent Questions</span></div>
          <h2 id="realtor-faq-heading">REALTOR NETWORK <span class="text-gold">FAQ</span></h2>
          <p class="muted-body">Straight answers before you fill out the form. For the full picture, read <a href="/novations/for-realtors">Novations for Realtors: Keep the Listing and the Commission</a>, the <a href="/novations">complete novation guide</a> and the <a href="/novations/faq">novation FAQ</a>.</p>
        </div>
        <div class="faq-list faq-list--open mt-xl">
{faq_items}
        </div>
        <div class="cta-btns"><a href="/novations/for-realtors" class="btn btn-outline">Novations for Realtors</a><a href="/novations/agreement" class="btn btn-outline">What Goes in a Novation Agreement</a><a href="/how-to-jv-a-novation" class="btn btn-outline">How to JV a Novation</a></div>
      </div>
    </section>

'''
    marker = '    <section class="section section-dark" id="realtor-intake"'
    assert marker in s
    s = s.replace(marker, section + marker, 1)
    s = s.replace('<a href="/novations-realtors-investors" class="btn btn-outline">Read Our Novation Guide</a>',
                  '<a href="/novations" class="btn btn-outline">Read Our Novation Guide</a>')
    write(p, s)
    print("realtors: patched")


# ------------------------------------------------------------------ /calculators
def patch_calculators():
    p = "calculators.html"
    s = read(p)
    if 'calc-jv-callout' in s:
        print("calculators: already patched")
        return
    title = "Free Wholesaler Calculators: MAO, Flip, Rental & Novation | Dispo Desk"
    meta = "Free deal calculators for wholesalers: MAO, assignment fee, flip, rental, wholetail and novation. Run your numbers, then submit your deal for JV."
    s = set_meta(s, title, meta)
    s = s.replace('<h1 id="property-heading">Wholesaler &amp; Investor Deal Calculator</h1>',
                  '<h1 id="property-heading">Free Wholesaler Deal Calculators</h1>')
    # WebApplication description/name stay; add Organization graph
    org_ld = '  <script type="application/ld+json">\n' + json.dumps({"@context": "https://schema.org", "@graph": [lib.ORG_NODE]}, indent=2, ensure_ascii=False) + "\n  </script>\n"
    s = s.replace('  <link rel="preconnect" href="https://fonts.googleapis.com">', org_ld + '  <link rel="preconnect" href="https://fonts.googleapis.com">', 1)
    cta = '''    <section class="calc-card calc-jv-callout" aria-labelledby="calc-cta-heading">
      <div class="calc-section-heading">
        <p class="calc-eyebrow">Next step</p>
        <h2 id="calc-cta-heading">Got a deal that pencils? Submit it for JV dispo</h2>
      </div>
      <p class="calc-seo-note">Run your numbers below, then send the deal to our nationwide dispo team. We review every submission within 24 hours.</p>
      <p class="calc-cta-row">
        <a class="calc-button calc-button-primary" href="/jv">Submit your deal for JV</a>
        <a class="calc-button calc-button-quiet" href="/resources">Free guides, checklists &amp; templates</a>
        <a class="calc-button calc-button-quiet" href="/novations">Novation guide</a>
      </p>
    </section>

'''
    marker = '    <nav class="calc-tabs"'
    assert marker in s
    s = s.replace(marker, cta + marker, 1)
    s = s.replace('<a href="/jv">submit the deal to Dispo Desk for a nationwide JV disposition</a>.',
                  '<a href="/jv">submit the deal to Dispo Desk for a nationwide JV disposition</a>, and grab the free <a href="/resources">guides, checklists and templates</a> while you are at it.', 1)
    # keep the appbar useful for navigation
    s = s.replace('<div class="calc-app-actions">',
                  '<div class="calc-app-actions">\n        <a class="calc-button calc-button-jv" href="/jv">Submit a deal</a>', 1)
    write(p, s)
    with open("css/calculators.css", "a", encoding="utf-8") as f:
        f.write("\n.calc-cta-row { display: flex; flex-wrap: wrap; gap: 0.6rem; margin: 0.9rem 0 0; }\n.calc-cta-row .calc-button { min-height: 40px; padding: 0.55rem 1rem; }\n")
    s = read(p)
    s = re.sub(r"calculators\.css\?v=\d+", "calculators.css?v=46", s)
    write(p, s)
    print("calculators: patched")


# ------------------------------------------------------------------ /how-to-jv-a-novation
def patch_howto():
    p = "how-to-jv-a-novation.html"
    s = read(p)
    if '"@graph"' in s:
        print("how-to: already patched")
        return
    title = "Novation JV Partner: How to JV a Novation Deal | Dispo Desk"
    meta = "How to JV a novation: the agreement, setup steps, paperwork, who drives what, pay and timelines. Free JV partner guide PDF."
    s = set_meta(s, title, meta)
    s = s.replace('<h1>HOW TO JV ON A NOVATION: <span class="text-gold">THE PARTNER PLAYBOOK</span></h1>',
                  '<h1>HOW TO JV A NOVATION: <span class="text-gold">PARTNER WITH DISPO DESK</span></h1>')
    p_ = {"path": "/how-to-jv-a-novation", "meta": meta, "schema": "Article", "h1": "How to JV a Novation: Partner With Dispo Desk",
          "crumbs": [("Home", "/"), ("Blog", "/blog"), ("How to JV a Novation", "/how-to-jv-a-novation")],
          "published": "2026-11-01", "modified": lib.BUILD_DATE}
    g = lib.schema_graph(p_)
    g["@graph"][1]["@type"] = "BlogPosting"
    s = replace_all_ld(s, ld(g))
    # inbound/outbound context links
    s = s.replace('''<p>New to the strategy? Start with <a href="/novations-realtors-investors">how novations work for realtors and investors</a> and <a href="/wholesale-vs-novation-vs-wholetail">wholesale vs. novation vs. wholetail</a>, then come back here.</p>''',
                  '''<p>New to the strategy? Start with our <a href="/novations">complete guide to real estate novations</a>, <a href="/novations/for-wholesalers">novations for wholesalers</a> and <a href="/novations/vs-wholesale">novation vs. wholesale vs. wholetail</a>, then come back here. Want the split structure first? See our <a href="/jv/splits">JV splits</a> and the <a href="/jv/agreement">JV agreement checklist</a>.</p>''')
    s = s.replace('<p><strong>Questions on a deal?</strong>',
                  '<p><strong>Related guides:</strong> <a href="/novations/agreement">what goes in a novation agreement</a>, <a href="/novations/realtor-commission-and-mls">realtor commissions and MLS rules on a novation</a>, <a href="/novations/faq">novation FAQ</a> and the free <a href="/resources">wholesaler resource hub</a>.</p>\n          <p><strong>Questions on a deal?</strong>', 1)
    write(p, s)
    print("how-to: patched")


if __name__ == "__main__":
    patch_jv()
    patch_realtors()
    patch_calculators()
    patch_howto()

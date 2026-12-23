"""Generate all new static pages.  Usage (from repo root):  python3 scripts/site/build.py
Page modules: pages_novations.py, pages_resources.py, pages_jv.py, each exporting PAGES = [dict, ...]
(see lib.render_page for the dict contract).  Missing modules are skipped so partial builds work.
"""
import importlib
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import lib  # noqa: E402

MODULES = ["pages_novations", "pages_novations2", "pages_resources", "pages_resources_tools", "pages_jv", "pages_misc"]


def all_pages():
    pages = []
    for m in MODULES:
        try:
            mod = importlib.import_module(m)
        except ModuleNotFoundError as e:
            if e.name == m:
                continue
            raise
        pages.extend(mod.PAGES)
    return pages


def render_404():
    links = [
        ("Submit a Deal (JV)", "/jv", "Send us your wholesale contract for nationwide JV dispo."),
        ("Novations Guide", "/novations", "How novations work for wholesalers and realtors."),
        ("Free Resources", "/resources", "Calculators, guides, checklists and templates."),
        ("Deal Calculators", "/calculators", "MAO, assignment fee, flip, rental and novation."),
        ("Realtor Network", "/realtors", "Join our novation-friendly agent network."),
    ]
    cards = lib.cards([(t, d, h, "Go &rarr;") for t, h, d in links])
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <link rel="icon" type="image/png" href="/favicon.png">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="{lib.csp()}">
  <meta name="robots" content="noindex, follow">
  <meta name="description" content="That page could not be found. Head to Dispo Desk's JV submission page, novations guide, free resources, calculators or realtor network.">
  <title>Page Not Found | Dispo Desk</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Oswald:wght@400;500;600;700&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/css/styles.css?v={lib.CSS_VER}">
  <script src="/js/site-config.js?v=1"></script>
  <script src="/js/analytics.js?v=1" defer></script>
</head>
<body>

{lib.nav_html("")}

  <main>
    <section class="nf-hero" aria-labelledby="nf-heading">
      <p class="nf-code" aria-hidden="true">404</p>
      <h1 id="nf-heading">THIS PAGE <span class="text-gold">MOVED OR NEVER EXISTED</span></h1>
      <p class="muted-body mt-sm" style="max-width:560px;margin-left:auto;margin-right:auto">The link may be old or mistyped. Here is where most people are headed:</p>
    </section>
    <section class="section-link-grid">
      <div class="container">
        {cards}
        <div class="cta-btns"><a href="/" class="btn btn-primary btn-lg">Back to Home</a><a href="/blog" class="btn btn-outline btn-lg">Browse the Blog</a></div>
      </div>
    </section>
  </main>

{lib.footer_html()}

  <script src="/js/main.js?v={lib.JS_VER}"></script>
</body>
</html>
'''


def main():
    pages = all_pages()
    for p in pages:
        lib.write_page(p)
    with open(os.path.join(lib.ROOT, "404.html"), "w", encoding="utf-8") as f:
        f.write(render_404())
    print(f"built {len(pages)} pages + 404.html")
    for p in pages:
        print(f"  {p['path']:<48} {lib.word_count(p['body']):>5} words")


if __name__ == "__main__":
    main()

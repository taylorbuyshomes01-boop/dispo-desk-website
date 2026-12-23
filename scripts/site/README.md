# Site generator notes
- `python3 scripts/site/build.py` regenerates all hub pages + 404.html (edit `pages_*.py`, not the HTML).
- `python3 scripts/site/finalize.py` rewrites sitemap.xml and _redirects. `python3 scripts/site/check_site.py` audits links/titles/schema.
- Before deploy, fill `js/site-config.js`: GA4 ID (set) and the 3 GHL webhook URLs (set) (realtors, partnerInquiry, proofOfFunds). Forms never fake success while a URL is blank.
- Render: `_redirects`/`_headers` are Netlify-style. If Render ignores them, add the 301 rules from `_redirects` (trailing-slash and /wholesale-vs-novation-vs-wholetail) in Dashboard > Redirects/Rewrites; 404.html is served automatically by Render static sites.

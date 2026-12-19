# Market report maintenance

The static report uses JSON in `data/market-report/`. Its city table is also
generated into `market-report.html` so the rankings are available without
JavaScript. Run commands from the repository root with Node 22:

```sh
npm ci
npm run market:test
npm run market:build
```

The builder downloads public Realtor.com and Census data, selects the newest
available supported Census population and CBSA files, and fails before writing
if downloads fail, fewer than 2,500 counties are reported, any list is empty, or
a selected county lacks map coordinates. It retains the existing update time
when the data has not changed. The 2020-to-2024 growth field always uses those
years even when a newer population vintage is available.

Edit `config.json` to adjust the city-screen state exclusions and disclosure
notes. After changing browser code, run `npm run market:bundle` and commit the
generated `js/market-report.js`. `npm run market:seed` requires at least 15
seed cities; the supplied November 2026 CSV contains only 10, so use the build
command to produce the complete ranking. The seed's original update date is
unknown, and private-market fields and explanations are removed on import.
The local `market-report-seed/` directory is ignored by Git because the supplied
CSV files contain private-market flags and should not be published.

The GitHub Actions workflow runs at 12:17 UTC on the tenth of each month and
supports manual dispatch. Enable Actions, grant workflow contents write
permission, and ensure the main branch permits the workflow bot to push. Verify
that a bot-authored push triggers the site's Render deployment; if branch
protection or deployment settings prevent it, an administrator must update
those settings.

Percentile ranks divide by the full eligible list size, including counties
missing that metric; a missing metric's weight is redistributed for that county.

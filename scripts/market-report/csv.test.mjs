import test from 'node:test';
import assert from 'node:assert/strict';
import { parse } from 'csv-parse/sync';
import { countyCsv } from './csv.mjs';

test('county download preserves records and safely quotes values', () => {
  const csv = countyCsv([
    { county: 'County, "North"', state: 'AL', fips: '01001', median_dom: 42, price_yoy_pct: -3.2 },
    { county: '=HYPERLINK("example")', state: 'NY', fips: '36055', median_dom: null }
  ]);
  const rows = parse(csv, { columns: true, skip_empty_lines: true });
  assert.equal(rows.length, 2);
  assert.equal(rows[0].county, 'County, "North"');
  assert.equal(rows[0].fips, '01001');
  assert.equal(rows[0].price_yoy_pct, '-3.2');
  assert.equal(rows[1].county, '\'=HYPERLINK("example")');
  assert.equal(rows[1].median_dom, '');
  assert.throws(() => countyCsv([]), /empty county list/);
});

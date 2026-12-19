import test from 'node:test';
import assert from 'node:assert/strict';
import { makeLists, pendingValid, principalCity, score, validateNewest, why } from './core.mjs';

test('newest data must have enough unique counties and cannot roll back the report', () => {
  const counties = Array.from({ length: 2500 }, (_, i) => ({ county_fips: String(i) }));
  assert.equal(validateNewest('202611', counties, '2026-10'), 2500);
  assert.throws(() => validateNewest('202611', counties.slice(1), '2026-10'), /only 2499 counties/);
  assert.throws(() => validateNewest('202611', counties, '2026-12'), /older than the published report/);
});

test('principal cities preserve hyphenated names and remove Census balance suffixes', () => {
  assert.equal(principalCity('Winston-Salem, NC', ['Winston-Salem']), 'Winston-Salem');
  assert.equal(principalCity('Cleveland-Elyria, OH', ['Elyria', 'Cleveland']), 'Cleveland');
  assert.equal(principalCity('Indianapolis-Carmel-Greenwood, IN', ['Carmel', 'Indianapolis city (balance)']), 'Indianapolis');
  assert.throws(() => principalCity('Unknown, ZZ', []), /Cannot identify principal city/);
});

test('percentile scoring averages ties and reweights missing pending data', () => {
  const rows = [
    { median_dom: 10, pending_ratio: 1, pending_listings: 1 },
    { median_dom: 20, pending_ratio: 0.05, pending_listings: 1 },
    { median_dom: 20, pending_ratio: 2, pending_listings: 1 }
  ];
  score(rows, [
    { field: 'median_dom', weight: 35, lower: true },
    { field: 'pending_ratio', weight: 25, valid: pendingValid }
  ]);
  assert.deepEqual(rows.map(row => row.score), [72, 50, 57]);
  assert.equal(pendingValid(0.5, { pending_listings: 0 }), false);
  assert.equal(pendingValid(0.1, { pending_listings: 1 }), true);
});

test('screens apply boundaries and top cities keep only the best eligible county per metro', () => {
  const county = (fips, state, population, price, dom, listings) => ({
    fips, state, county: `${fips} County`, population, median_list_price: price, median_dom: dom,
    new_listings: listings, pending_ratio: 1, pending_listings: 1, price_cut_share_pct: 10,
    price_yoy_pct: 2, dom_yoy_pct: -1
  });
  const rows = [
    county('01001', 'OH', 500000, 250000, 40, 100),
    county('01002', 'OH', 500000, 300000, 50, 50),
    county('01003', 'IL', 800000, 200000, 30, 200),
    county('01004', 'TX', 150000, 400000, 90, 10),
    county('01005', 'TX', 100000, 350000, 65, 10),
    county('24510', 'MD', 400000, 200000, 45, 80)
  ];
  const metros = new Map([
    ['01001', { code: 'A', city: 'First' }], ['01002', { code: 'A', city: 'First' }],
    ['01003', { code: 'B', city: 'Excluded' }], ['24510', { code: 'C', city: 'Baltimore' }]
  ]);
  const result = makeLists(rows, metros);
  assert.deepEqual(result.main.map(row => row.fips), ['01001', '01002', '01005']);
  assert.ok(result.hot.some(row => row.fips === '01004'));
  assert.ok(!result.hot.some(row => row.fips === '01005'));
  assert.deepEqual(result.top15.map(row => row.fips), ['01001', '24510']);
  assert.equal(result.top15[0].city, 'First, OH');
  assert.match(result.top15[0].rules, /Ohio: written wholesaler disclosure required/);
});

test('city rankings include at most fifteen cities in score order', () => {
  const states = ['OH', 'TX', 'MO', 'MD', 'NY', 'MI'];
  const rows = Array.from({ length: 18 }, (_, i) => ({
    fips: String(i).padStart(5, '0'), state: states[Math.floor(i / 3)], population: 600000,
    median_dom: 30 + i, median_list_price: 200000 + i * 1000, new_listings: 500 - i,
    pending_ratio: 1, pending_listings: 1
  }));
  const metros = new Map(rows.map(row => [row.fips, { code: row.fips, city: `City ${row.fips}` }]));
  const cities = makeLists(rows, metros).top15;
  assert.equal(cities.length, 15);
  assert.deepEqual(cities.map(row => row.rank), Array.from({ length: 15 }, (_, i) => i + 1));
  assert.ok(cities.every((row, i) => !i || cities[i - 1].wholesale_score >= row.wholesale_score));
});

test('city explanation uses supplied figures without private-market language', () => {
  assert.equal(why({ median_dom: 34, median_list_price: 269900, new_listings: 512 }),
    '34-day median time on market and $269,900 median list price.');
});

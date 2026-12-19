import { readFile, mkdir, copyFile } from 'node:fs/promises';
import { parse } from 'csv-parse/sync';
import { number, reportDir, rules, score, why, writeReport } from './core.mjs';

const source = new URL('../../market-report-seed/', import.meta.url);
const readCsv = async name => parse(await readFile(new URL(name, source), 'utf8'), { columns: true, skip_empty_lines: true });
const privateFields = new Set(['your_market', 'metro', 'also_in_main_screen', 'why', 'rules']);
function clean(row) {
  return Object.fromEntries(Object.entries(row)
    .filter(([key]) => !privateFields.has(key))
    .map(([key, value]) => [key, ['fips', 'county', 'state', 'city', 'label', 'pending_reported'].includes(key) ? value : number(value)]));
}

const [main, hot, top10] = await Promise.all([
  readCsv('counties_nov2026.csv'), readCsv('hot_counties_nov2026.csv'), readCsv('top10_cities_nov2026.csv')
]);
const seedCities = top10.map(clean);
if (seedCities.length < 15) throw new Error('The seed contains fewer than 15 cities; run npm run market:build instead');
score(seedCities, [
  { field: 'median_dom', weight: 30, lower: true },
  { field: 'median_list_price', weight: 25, lower: true },
  { field: 'new_listings', weight: 25 },
  { field: 'pending_ratio', weight: 20, valid: value => value != null && value >= 0.1 }
]);
const lists = {
  main: main.map(clean),
  hot: hot.map(row => ({ ...clean(row), tier: Number(row.heat_score) >= 80 ? 'Hot' : Number(row.heat_score) >= 60 ? 'Warm' : 'Mild' })),
  top15: seedCities.slice(0, 15).map(row => {
    const explanation = why(row);
    const { score: unusedScore, scorePrecise, scoreParts, ...cleanRow } = row;
    return { ...cleanRow, why: explanation, rules: rules(cleanRow.state) };
  })
};
await mkdir(reportDir, { recursive: true });
await copyFile(new URL('us_states.json', source), new URL('us_states.json', reportDir));
await writeReport(lists, '2026-11', null);
for (const [name, rows] of Object.entries(lists)) console.log(`${name}: ${rows.length}; top 3: ${rows.slice(0, 3).map(row => row.city || row.label).join(', ')}`);

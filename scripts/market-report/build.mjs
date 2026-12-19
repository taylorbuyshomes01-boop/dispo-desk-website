import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { parse } from 'csv-parse/sync';
import { geoCentroid } from 'd3-geo';
import { feature } from 'topojson-client';
import readXlsx from 'read-excel-file/node';
import { makeLists, number, percent, principalCity, reportDir, validateNewest, writeReport } from './core.mjs';

const realtorUrl = 'https://econdata.s3-us-west-2.amazonaws.com/Reports/Core/RDC_Inventory_Core_Metrics_County.csv';
const censusBase = 'https://www2.census.gov/programs-surveys';
const cbsaBase = `${censusBase}/metro-micro/geographies/reference-files`;
const require = createRequire(import.meta.url);
const ct = {
  '09110': [-72.68, 41.80], '09120': [-73.25, 41.22], '09130': [-72.47, 41.42],
  '09140': [-73.10, 41.55], '09150': [-71.97, 41.85], '09160': [-73.25, 41.85],
  '09170': [-72.90, 41.35], '09180': [-72.10, 41.45], '09190': [-73.45, 41.30]
};
async function download(url, optional = false) {
  const response = await fetch(url, { signal: AbortSignal.timeout(120000) });
  if (optional && response.status === 404) return null;
  if (!response.ok) throw new Error(`Download failed (${response.status}): ${url}`);
  return response;
}
async function latestPopulation() {
  for (let year = new Date().getUTCFullYear(); year >= 2024; year--) {
    const url = `${censusBase}/popest/datasets/2020-${year}/counties/totals/co-est${year}-alldata.csv`;
    const response = await download(url, true);
    if (response) {
      console.log(`Population vintage: ${year}`);
      return { year, text: new TextDecoder('windows-1252').decode(await response.arrayBuffer()) };
    }
  }
  throw new Error('No supported Census population vintage found');
}
async function latestCbsa() {
  const listing = await (await download(`${cbsaBase}/`)).text();
  const years = [...listing.matchAll(/href="(20\d{2})\/"/g)].map(match => Number(match[1])).sort((a, b) => b - a);
  for (const year of years) {
    const url = `${cbsaBase}/${year}/delineation-files/list1_${year}.xlsx`;
    const response = await download(url, true);
    if (response) {
      console.log(`CBSA vintage: ${year}`);
      const citiesUrl = `${cbsaBase}/${year}/delineation-files/list2_${year}.xlsx`;
      const citiesResponse = await download(citiesUrl);
      return Promise.all([
        readXlsx(Buffer.from(await response.arrayBuffer())),
        readXlsx(Buffer.from(await citiesResponse.arrayBuffer()))
      ]);
    }
  }
  throw new Error('No supported Census CBSA workbook found');
}
const csv = text => parse(text, { columns: true, skip_empty_lines: true, bom: true, relax_column_count: true });
const fips = (state, county) => `${String(state).padStart(2, '0')}${String(county).padStart(3, '0')}`;
const [realtorResponse, population, workbooks, topologyText] = await Promise.all([
  download(realtorUrl), latestPopulation(), latestCbsa(), readFile(require.resolve('us-atlas/counties-10m.json'), 'utf8')
]);
const source = csv(await realtorResponse.text()).filter(row => /^\d{6}$/.test(row.month_date_yyyymm));
const newest = source.reduce((month, row) => row.month_date_yyyymm > month ? row.month_date_yyyymm : month, '');
const latest = source.filter(row => row.month_date_yyyymm === newest);
let publishedMonth;
try {
  const existing = JSON.parse(await readFile(new URL('top15.json', reportDir), 'utf8'));
  publishedMonth = existing.dataMonth;
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
const countyCount = validateNewest(newest, latest, publishedMonth);

const populations = new Map(csv(population.text).filter(row => row.SUMLEV === '050' || row.SUMLEV === '50').map(row => [
  fips(row.STATE, row.COUNTY),
  { population: number(row[`POPESTIMATE${population.year}`]), pop2020: number(row.POPESTIMATE2020),
    pop2024: number(row.POPESTIMATE2024), county: row.CTYNAME }
]));
const cbsa = new Map();
const [workbook, citiesWorkbook] = workbooks;
const cityNames = new Map();
for (const row of citiesWorkbook.slice(3)) {
  if (!row[0] || !row[3]) continue;
  const code = String(row[0]);
  if (!cityNames.has(code)) cityNames.set(code, []);
  cityNames.get(code).push(String(row[3]));
}
const metros = new Map();
for (const row of workbook.slice(3)) {
  if (row[0] && row[3] && row[9] != null && row[10] != null) {
    const code = String(row[0]);
    if (!metros.has(code)) metros.set(code, { code, city: principalCity(String(row[3]), cityNames.get(code) || []) });
    cbsa.set(fips(row[9], row[10]), metros.get(code));
  }
}
const topology = JSON.parse(topologyText);
const locations = new Map(feature(topology, topology.objects.counties).features.map(item => [
  String(item.id).padStart(5, '0'), geoCentroid(item)
]));
for (const [id, point] of Object.entries(ct)) locations.set(id, point);
let missingPopulation = 0;
const counties = latest.map(row => {
  const id = String(row.county_fips).padStart(5, '0');
  const pop = populations.get(id);
  if (!pop) { missingPopulation++; return null; }
  const state = row.county_name.split(',').at(-1).trim().toUpperCase();
  const [lon, lat] = locations.get(id) ?? [null, null];
  return {
    county: pop.county, state, fips: id, population: pop.population,
    median_list_price: number(row.median_listing_price), price_yoy_pct: percent(number(row.median_listing_price_yy)),
    median_dom: number(row.median_days_on_market), dom_yoy_pct: percent(number(row.median_days_on_market_yy)),
    active_listings: number(row.active_listing_count), inventory_yoy_pct: percent(number(row.active_listing_count_yy)),
    new_listings: number(row.new_listing_count), pending_listings: number(row.pending_listing_count),
    pending_ratio: number(row.pending_ratio), price_cut_share_pct: percent(number(row.price_reduced_share)),
    price_per_sqft: number(row.median_listing_price_per_square_foot),
    pop_growth_pct: pop.pop2020 && pop.pop2024 ? percent((pop.pop2024 - pop.pop2020) / pop.pop2020) : null,
    label: `${pop.county.replace(/ (County|Parish)$/i, '')}, ${state}`, lon, lat
  };
}).filter(Boolean);
if (missingPopulation) console.warn(`${missingPopulation} Realtor.com counties could not be matched to Census population data`);
const lists = makeLists(counties, cbsa);
if (lists.top15.length < 15) throw new Error(`Only ${lists.top15.length} eligible cities; refusing to overwrite the top 15 report`);
for (const [name, rows] of Object.entries(lists)) {
  if (!rows.length) throw new Error(`${name} list is empty; refusing to overwrite data`);
  const missing = rows.filter(row => row.lon == null || row.lat == null);
  if (missing.length) throw new Error(`${name} is missing county coordinates: ${missing.map(row => row.fips).join(', ')}`);
  console.log(`${name}: ${rows.length}; top 3: ${rows.slice(0, 3).map(row => `${row.city || row.label}${row.heat_score != null ? ` (${row.heat_score})` : row.wholesale_score != null ? ` (${row.wholesale_score})` : ''}`).join(', ')}`);
}
console.log(`Newest month: ${newest}; ${countyCount} counties`);
await writeReport(lists, `${newest.slice(0, 4)}-${newest.slice(4)}`, new Date().toISOString());

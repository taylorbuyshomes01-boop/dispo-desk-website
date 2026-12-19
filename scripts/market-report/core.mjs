import { readFile, writeFile } from 'node:fs/promises';
import config from './config.json' with { type: 'json' };

export const reportDir = new URL('../../data/market-report/', import.meta.url);
const pageUrl = new URL('../../market-report.html', import.meta.url);

export const number = value => value === '' || value == null || !Number.isFinite(Number(value)) ? null : Number(value);
export const percent = value => value == null ? null : Math.round(value * 10000) / 100;
export const rules = state => config.disclosureStates[state]
  ? `${config.disclosureStates[state]}: written wholesaler disclosure required`
  : 'No wholesaling-specific statute found';
export function why(row) {
  const phrases = {
    median_dom: `${integer(row.median_dom)}-day median time on market`,
    median_list_price: `${money(row.median_list_price)} median list price`,
    new_listings: `${integer(row.new_listings)} new listings`,
    pending_ratio: `${row.pending_ratio?.toFixed(2)} pending listings per active listing`
  };
  const parts = (row.scoreParts || []).filter(part => phrases[part.field]).sort((a, b) => b.rank - a.rank);
  const fields = parts.length >= 2 ? parts.slice(0, 2).map(part => part.field) : ['median_dom', 'median_list_price'];
  return `${fields.map(field => phrases[field]).join(' and ')}.`;
}
export const integer = value => value == null ? 'Not reported' : Math.round(value).toLocaleString('en-US');
export const money = value => value == null ? 'Not reported' : `$${Math.round(value).toLocaleString('en-US')}`;
export const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);

export function principalCity(title, names) {
  const candidates = names.map(name => name.replace(/ (?:unified government|consolidated government|metropolitan government|metro government|city) \(balance\)$| \(balance\)$/i, ''));
  const matches = candidates.filter(city => title.startsWith(`${city},`) || title.startsWith(`${city}-`));
  if (!matches.length) throw new Error(`Cannot identify principal city for CBSA: ${title}`);
  return matches.sort((a, b) => b.length - a.length)[0];
}

export function validateNewest(month, rows, publishedMonth) {
  const count = new Set(rows.map(row => String(row.county_fips).padStart(5, '0'))).size;
  if (count < 2500) throw new Error(`Newest month ${month} has only ${count} counties; refusing to overwrite data`);
  if (publishedMonth && month < publishedMonth.replace('-', '')) {
    throw new Error(`Newest source month ${month} is older than the published report ${publishedMonth}`);
  }
  return count;
}

export function score(rows, metrics) {
  const ranks = new Map(rows.map(row => [row, []]));
  for (const { field, weight, lower, valid = value => value != null } of metrics) {
    const sorted = rows.filter(row => valid(row[field], row)).sort((a, b) =>
      lower ? b[field] - a[field] : a[field] - b[field]);
    for (let start = 0; start < sorted.length;) {
      let end = start + 1;
      while (end < sorted.length && sorted[end][field] === sorted[start][field]) end++;
      const rank = ((start + 1 + end) / 2) / rows.length;
      for (let i = start; i < end; i++) ranks.get(sorted[i]).push({ field, rank, weight });
      start = end;
    }
  }
  for (const row of rows) {
    const parts = ranks.get(row);
    const total = parts.reduce((sum, part) => sum + part.weight, 0);
    row.scorePrecise = total ? parts.reduce((sum, part) => sum + part.rank * part.weight, 0) / total * 100 : null;
    row.score = row.scorePrecise == null ? null : Math.round(row.scorePrecise);
    row.scoreParts = parts;
  }
}

export const pendingValid = (value, row) => value != null && value >= 0.1 && row.pending_listings > 0;
const byScore = (a, b) => b.score - a.score || a.fips.localeCompare(b.fips);
const has = (row, fields) => fields.every(field => row[field] != null);

export function makeLists(counties, cbsa) {
  const main = counties.filter(row => row.population >= 100000 &&
    row.median_list_price >= 250000 && row.median_list_price <= 350000 && row.median_dom != null && row.median_dom <= 65)
    .map(row => ({ ...row }))
    .sort((a, b) => a.median_dom - b.median_dom || (b.pending_ratio ?? -Infinity) - (a.pending_ratio ?? -Infinity) || a.fips.localeCompare(b.fips));

  const hot = counties.filter(row => row.population >= 150000 &&
    row.median_list_price >= 200000 && row.median_list_price <= 400000 && row.median_dom != null && row.median_dom <= 90)
    .map(row => ({ ...row }));
  score(hot, [
    { field: 'median_dom', weight: 35, lower: true },
    { field: 'pending_ratio', weight: 25, valid: pendingValid },
    { field: 'price_cut_share_pct', weight: 20, lower: true },
    { field: 'price_yoy_pct', weight: 10 },
    { field: 'dom_yoy_pct', weight: 10, lower: true }
  ]);
  hot.sort(byScore);
  hot.forEach((row, i) => {
    row.rank = i + 1;
    row.heat_score = row.score;
    row.tier = row.score >= 80 ? 'Hot' : row.score >= 60 ? 'Warm' : 'Mild';
    row.pending_reported = pendingValid(row.pending_ratio, row) ? 'Yes' : 'No';
    delete row.score;
    delete row.scorePrecise;
    delete row.scoreParts;
  });

  const pool = counties.filter(row => (row.population >= 500000 || ['24510', '29510'].includes(row.fips)) &&
    has(row, ['median_dom', 'median_list_price', 'new_listings'])).map(row => ({ ...row }));
  score(pool, [
    { field: 'median_dom', weight: 30, lower: true },
    { field: 'median_list_price', weight: 25, lower: true },
    { field: 'new_listings', weight: 25 },
    { field: 'pending_ratio', weight: 20, valid: pendingValid }
  ]);
  const seen = new Set();
  const metros = [];
  for (const row of pool.sort((a, b) => b.scorePrecise - a.scorePrecise || a.fips.localeCompare(b.fips))) {
    const metro = cbsa.get(row.fips);
    if (!metro || config.excludedStates.includes(row.state) || seen.has(metro.code)) continue;
    seen.add(metro.code);
    metros.push({ row, metro });
  }
  const states = new Map();
  const top = [];
  for (const { row, metro } of metros) {
    if ((states.get(row.state) ?? 0) >= 3) continue;
    states.set(row.state, (states.get(row.state) ?? 0) + 1);
    const { score: wholesale_score, scorePrecise, scoreParts, ...fields } = row;
    top.push({ ...fields, rank: top.length + 1, city: `${metro.city}, ${row.state}`, wholesale_score, why: why(row), rules: rules(row.state) });
    if (top.length === 10) break;
  }
  return { main, hot, top10: top };
}

export function topTable(rows) {
  const maxDom = Math.max(...rows.map(row => row.median_dom || 0), 1);
  const maxPrice = Math.max(...rows.map(row => row.median_list_price || 0), 1);
  return rows.map(row => `<tr><td><span class="rank">${row.rank}</span></td><th scope="row">${escapeHtml(row.city)}</th>` +
    `<td>${integer(row.median_dom)} days <progress max="${maxDom}" value="${row.median_dom}" aria-label="Median days on market"></progress></td>` +
    `<td>${money(row.median_list_price)} <progress max="${maxPrice}" value="${row.median_list_price}" aria-label="Median list price"></progress></td>` +
    `<td>${integer(row.wholesale_score)}</td><td>${escapeHtml(row.why)}</td><td>${escapeHtml(row.rules)}</td></tr>`).join('\n');
}

export async function writeReport(lists, dataMonth, updatedAt) {
  let page = await readFile(pageUrl, 'utf8');
  const start = '<!-- TOP10:START -->';
  const end = '<!-- TOP10:END -->';
  if (!page.includes(start) || !page.includes(end)) throw new Error('Top 10 HTML markers are missing');
  let rendered = page.replace(/<!-- TOP10:START -->[\s\S]*?<!-- TOP10:END -->/, `${start}\n${topTable(lists.top10)}\n${end}`);
  const reports = [];
  for (const [name, rows] of Object.entries(lists)) {
    if (!rows.length) throw new Error(`${name} list is empty`);
    const url = new URL(`${name === 'top10' ? 'top10' : name}.json`, reportDir);
    let previous;
    try { previous = JSON.parse(await readFile(url, 'utf8')); }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
    reports.push({ url, rows, previous, changed: !previous || previous.dataMonth !== dataMonth || JSON.stringify(previous.rows) !== JSON.stringify(rows) });
  }
  const timestamp = reports.some(report => report.changed) ? updatedAt : reports[0].previous.updatedAt;
  for (const { url, rows } of reports) await writeFile(url, JSON.stringify({ dataMonth, updatedAt: timestamp, rows }, null, 2) + '\n');
  const [year, month] = dataMonth.split('-').map(Number);
  const monthName = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(year, month - 1)));
  const date = timestamp ? new Date(timestamp).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }) : 'unavailable for supplied seed data';
  rendered = rendered.replace(/(<p id="report-dates">)[\s\S]*?(<\/p>)/, `$1Data month: ${monthName} &middot; Last updated: ${date}$2`);
  if (rendered !== page) await writeFile(pageUrl, rendered);
}

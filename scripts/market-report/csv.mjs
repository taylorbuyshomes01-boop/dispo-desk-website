const countyFields = [
  'rank', 'county', 'state', 'fips', 'label', 'heat_score', 'tier', 'pending_reported',
  'population', 'median_list_price', 'price_yoy_pct', 'median_dom', 'dom_yoy_pct',
  'active_listings', 'inventory_yoy_pct', 'new_listings', 'pending_listings',
  'pending_ratio', 'price_cut_share_pct', 'price_per_sqft', 'pop_growth_pct', 'lon', 'lat'
];

function cell(value) {
  if (value == null) return '';
  let text = String(value);
  if (typeof value === 'string' && (/^[\t\r\n]/.test(text) || /^\s*[=+\-@]/.test(text))) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export function countyCsv(rows) {
  if (!rows.length) throw new Error('Cannot download an empty county list');
  const fields = countyFields.filter(field => rows.some(row => Object.hasOwn(row, field)));
  const lines = [fields.map(cell).join(','), ...rows.map(row => fields.map(field => cell(row[field])).join(','))];
  return `${lines.join('\r\n')}\r\n`;
}

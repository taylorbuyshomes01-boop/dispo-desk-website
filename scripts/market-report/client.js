import { geoAlbersUsa, geoPath } from 'd3-geo';
import { select } from 'd3-selection';
import { zoom, zoomIdentity, zoomTransform } from 'd3-zoom';
import { countyCsv } from './csv.mjs';
import { nearestTouchDot } from './map-touch.mjs';

const root = '/data/market-report/';
const int = value => value == null ? 'Not reported' : Math.round(value).toLocaleString('en-US');
const money = value => value == null ? 'Not reported' : `$${int(value)}`;
const pct = value => value == null ? 'Not reported' : `${value.toFixed(1)}%`;
const ratio = value => value == null ? 'Not reported' : value.toFixed(2);
const element = (tag, text, className) => {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (className) node.className = className;
  return node;
};
const median = values => {
  const sorted = values.filter(value => value != null).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};
function metrics(id, values) {
  const container = document.getElementById(id);
  for (const [label, value] of values) {
    const tile = element('div', null, 'metric');
    tile.append(element('strong', value), element('span', label));
    container.append(tile);
  }
}
function map(id, rows, states, heat) {
  const container = document.getElementById(`${id}-map`);
  const detail = document.getElementById(`${id}-map-detail`);
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 960 600');
  svg.setAttribute('role', 'group');
  svg.setAttribute('aria-label', `${heat ? 'Heat tiers' : 'Main screen'} county map. County dots can be selected for details.`);
  const layer = document.createElementNS(ns, 'g');
  svg.append(layer);
  const projection = geoAlbersUsa().fitExtent([[10, 10], [950, 590]], states);
  const path = geoPath(projection);
  for (const state of states.features) {
    const shape = document.createElementNS(ns, 'path');
    shape.setAttribute('d', path(state) || '');
    shape.setAttribute('class', 'state');
    layer.append(shape);
  }
  const maxPop = Math.max(...rows.map(row => row.population || 0), 1);
  const dots = [];
  let selectedPoint = null;
  let popupPoint = null;
  let popupPinned = false;
  const canvas = element('div', null, 'map-canvas');
  const popup = element('div', null, 'map-popup');
  const popupTitle = element('strong');
  const popupInfo = element('span', null, 'map-popup-info');
  const popupClose = element('button', '×', 'map-popup-close');
  popupClose.type = 'button';
  popupClose.setAttribute('aria-label', 'Close county details');
  popup.setAttribute('role', 'group');
  popup.setAttribute('aria-label', 'County details');
  popup.hidden = true;
  popup.append(popupTitle, popupInfo, popupClose);
  canvas.append(svg, popup);
  function hidePopup() {
    popup.hidden = true;
    popupPoint = null;
    popupPinned = false;
  }
  function positionPopup() {
    if (popup.hidden || !popupPoint) return;
    const [x, y] = zoomTransform(svg).apply(popupPoint);
    const bounds = svg.getBoundingClientRect();
    const left = x / 960 * bounds.width;
    const top = y / 600 * bounds.height;
    const maxLeft = Math.max(0, bounds.width - popup.offsetWidth);
    const maxTop = Math.max(0, bounds.height - popup.offsetHeight);
    const popupTop = top - popup.offsetHeight - 10 >= 0 ? top - popup.offsetHeight - 10 : top + 10;
    popup.style.left = `${Math.max(0, Math.min(maxLeft, left - popup.offsetWidth / 2))}px`;
    popup.style.top = `${Math.max(0, Math.min(maxTop, popupTop))}px`;
  }
  popupClose.addEventListener('click', hidePopup);
  container.addEventListener('keydown', event => {
    if (event.key === 'Escape') hidePopup();
  });
  svg.addEventListener('click', event => {
    if (event.target.tagName !== 'circle') hidePopup();
  });
  window.addEventListener('resize', positionPopup);
  const controls = element('div', null, 'map-zoom-controls');
  const mapName = heat ? 'hot list' : 'main screen';
  const zoomIn = element('button', '+');
  const zoomOut = element('button', '−');
  const reset = element('button', 'Reset');
  const zoomLevel = element('span', '100%', 'map-zoom-level');
  zoomLevel.setAttribute('aria-live', 'polite');
  for (const [button, label] of [[zoomIn, `Zoom in on ${mapName} map`], [zoomOut, `Zoom out on ${mapName} map`], [reset, `Reset ${mapName} map zoom`]]) {
    button.type = 'button';
    button.setAttribute('aria-label', label);
  }
  controls.append(zoomIn, zoomOut, reset, zoomLevel);
  const behavior = zoom()
    .extent([[0, 0], [960, 600]])
    .translateExtent([[0, 0], [960, 600]])
    .scaleExtent([1, 16])
    .on('start', event => {
      if (event.sourceEvent) {
        selectedPoint = null;
        hidePopup();
      }
    })
    .on('zoom', event => {
      const { transform } = event;
      layer.setAttribute('transform', transform.toString());
      for (const { dot, radius } of dots) dot.setAttribute('r', String(radius / transform.k));
      svg.classList.toggle('is-zoomed', transform.k > 1);
      zoomIn.disabled = transform.k >= 16;
      zoomOut.disabled = transform.k <= 1;
      reset.disabled = transform.k <= 1;
      zoomLevel.textContent = `${Math.round(transform.k * 100)}%`;
      positionPopup();
    });
  const selection = select(svg).call(behavior).on('wheel.zoom', null).on('dblclick.zoom', null);
  const changeZoom = factor => {
    const anchor = selectedPoint ? zoomTransform(svg).apply(selectedPoint) : [480, 300];
    selection.call(behavior.scaleBy, factor, anchor);
    if (selectedPoint) selection.call(behavior.translateTo, ...selectedPoint);
  };
  zoomIn.addEventListener('click', () => changeZoom(2));
  zoomOut.addEventListener('click', () => changeZoom(0.5));
  reset.addEventListener('click', () => {
    selectedPoint = null;
    hidePopup();
    selection.call(behavior.transform, zoomIdentity);
  });
  zoomOut.disabled = true;
  reset.disabled = true;
  for (const row of rows) {
    const point = row.lon != null && row.lat != null ? projection([row.lon, row.lat]) : null;
    if (!point) continue;
    const dot = document.createElementNS(ns, 'circle');
    dot.setAttribute('cx', point[0]);
    dot.setAttribute('cy', point[1]);
    const radius = 2.5 + 7 * Math.sqrt((row.population || 0) / maxPop);
    dot.setAttribute('r', String(radius));
    dot.setAttribute('class', `dot-${heat ? row.tier.toLowerCase() : 'main'}`);
    dot.setAttribute('tabindex', '0');
    dot.setAttribute('role', 'button');
    dot.setAttribute('data-fips', row.fips);
    const countyName = `${row.county}, ${row.state}`;
    const summary = `Population ${int(row.population)} · ${int(row.median_dom)} days on market · ${money(row.median_list_price)} median list price${heat ? ` · ${row.tier}, heat score ${row.heat_score}` : ''}`;
    const description = `${countyName}: ${summary}.`;
    dot.setAttribute('aria-label', description);
    const title = document.createElementNS(ns, 'title');
    title.textContent = description;
    dot.append(title);
    const show = pin => {
      if (popupPinned && !pin) return;
      popupPoint = point;
      popupPinned = pin;
      popup.classList.toggle('is-pinned', pin);
      popup.setAttribute('aria-hidden', String(!pin));
      popupClose.tabIndex = pin ? 0 : -1;
      popupTitle.textContent = countyName;
      popupInfo.textContent = summary;
      popup.hidden = false;
      detail.textContent = description;
      positionPopup();
    };
    dot.addEventListener('mouseenter', () => show(false));
    dot.addEventListener('mouseleave', () => { if (!popupPinned) hidePopup(); });
    dot.addEventListener('focus', () => {
      selectedPoint = point;
      if (zoomTransform(svg).k > 1) selection.call(behavior.translateTo, ...point);
      show(true);
    });
    dot.addEventListener('click', () => { selectedPoint = point; show(true); });
    dot.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); show(true); } });
    layer.append(dot);
    dots.push({ dot, radius, point, show });
  }
  let touchStart = null;
  svg.addEventListener('touchstart', event => {
    if (event.touches.length !== 1) {
      touchStart = null;
      return;
    }
    const touch = event.touches[0];
    touchStart = { id: touch.identifier, x: touch.clientX, y: touch.clientY };
  }, { capture: true, passive: true });
  svg.addEventListener('touchmove', event => {
    if (!touchStart) return;
    const touch = Array.from(event.touches).find(item => item.identifier === touchStart.id);
    if (event.touches.length !== 1 || !touch || Math.hypot(touch.clientX - touchStart.x, touch.clientY - touchStart.y) > 10) touchStart = null;
  }, { capture: true, passive: true });
  svg.addEventListener('touchcancel', () => { touchStart = null; }, { capture: true, passive: true });
  svg.addEventListener('touchend', event => {
    const touch = touchStart && Array.from(event.changedTouches).find(item => item.identifier === touchStart.id);
    touchStart = null;
    if (!touch || event.touches.length) return;
    const selected = nearestTouchDot(dots, zoomTransform(svg), svg.getBoundingClientRect(), touch.clientX, touch.clientY);
    if (!selected) return;
    event.preventDefault();
    selectedPoint = selected.point;
    selected.show(true);
  }, { capture: true, passive: false });
  container.append(controls, element('p', 'Tap or select a dot to see its county. Use + or − to zoom, then drag the map to move around.', 'map-zoom-help'), canvas);
}
function table(id, rows, heat, dataMonth) {
  const target = document.getElementById(`${id}-table`);
  const toolbar = element('div', null, 'table-toolbar');
  const label = element('label', 'Filter by state');
  const select = element('select');
  select.append(new Option('All states', ''));
  for (const state of [...new Set(rows.map(row => row.state))].sort()) select.append(new Option(state, state));
  label.append(select);
  const toggle = element('button', 'Show all');
  toggle.type = 'button';
  const download = element('button', 'Download all counties (CSV)');
  download.type = 'button';
  download.setAttribute('aria-label', `Download all ${heat ? 'hot list' : 'main screen'} counties as CSV`);
  download.addEventListener('click', () => {
    try {
      const file = new Blob([countyCsv(rows)], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(file);
      const link = element('a');
      link.href = url;
      link.download = `dispo-desk-${id}-counties-${dataMonth}.csv`;
      link.hidden = true;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      console.error('Unable to download county list:', error);
      const message = document.getElementById('report-error');
      message.textContent = 'The county list could not be downloaded. Please try again.';
      message.hidden = false;
    }
  });
  const count = element('span');
  toolbar.append(label, toggle, download, count);
  const wrap = element('div', null, 'table-wrap');
  const tableNode = element('table');
  const head = element('thead');
  const body = element('tbody');
  const columns = [
    ...(heat ? [['rank', 'Rank', int], ['label', 'County', String], ['heat_score', 'Heat score', int], ['tier', 'Tier', String]] : [['label', 'County', String]]),
    ['state', 'State', String], ['population', 'Population', int], ['median_dom', 'Days on market', int],
    ['median_list_price', 'Median list price', money], ['pending_ratio', 'Pending ratio', ratio],
    ...(heat ? [['pending_reported', 'Pending reported', String]] : []),
    ['price_yoy_pct', 'Price YoY', pct], ['dom_yoy_pct', 'DOM YoY', pct],
    ['active_listings', 'Active listings', int], ['new_listings', 'New listings', int]
  ];
  let sortKey = heat ? 'rank' : 'median_dom';
  let descending = false;
  let showAll = false;
  function render() {
    head.replaceChildren();
    const heading = element('tr');
    for (const [key, title] of columns) {
      const th = element('th');
      th.scope = 'col';
      if (key === sortKey) th.setAttribute('aria-sort', descending ? 'descending' : 'ascending');
      const button = element('button', `${title}${key === sortKey ? (descending ? ' ↓' : ' ↑') : ''}`, 'sort-button');
      button.type = 'button';
      button.addEventListener('click', () => {
        if (sortKey === key) descending = !descending;
        else { sortKey = key; descending = false; }
        render();
      });
      th.append(button);
      heading.append(th);
    }
    head.append(heading);
    const filtered = rows.filter(row => !select.value || row.state === select.value);
    const sorted = [...filtered].sort((a, b) => {
      const x = a[sortKey], y = b[sortKey];
      if (x == null || y == null) return x == null ? (y == null ? 0 : 1) : -1;
      const order = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
      return (descending ? -order : order) || (sortKey === 'median_dom' ? (b.pending_ratio ?? -Infinity) - (a.pending_ratio ?? -Infinity) : 0);
    });
    const shown = showAll ? sorted : sorted.slice(0, 25);
    body.replaceChildren();
    for (const row of shown) {
      const tr = element('tr');
      for (const [key, , format] of columns) {
        const cell = element(key === 'label' ? 'th' : 'td', row[key] == null ? 'Not reported' : format(row[key]));
        if (key === 'label') cell.scope = 'row';
        tr.append(cell);
      }
      body.append(tr);
    }
    count.textContent = `Showing ${shown.length} of ${filtered.length} counties`;
    toggle.textContent = showAll ? 'Show top 25' : 'Show all';
    toggle.hidden = filtered.length <= 25;
  }
  select.addEventListener('change', render);
  toggle.addEventListener('click', () => { showAll = !showAll; render(); });
  tableNode.append(head, body);
  wrap.append(tableNode);
  target.append(toolbar, wrap);
  render();
}
async function load(file) {
  const response = await fetch(root + file);
  if (!response.ok) throw new Error(`${file}: HTTP ${response.status}`);
  return response.json();
}
try {
  const [top, hot, main, states] = await Promise.all(['top15.json', 'hot.json', 'main.json', 'us_states.json'].map(load));
  if (hot.dataMonth !== top.dataMonth || main.dataMonth !== top.dataMonth) throw new Error('Report data months do not match');
  const [year, month] = top.dataMonth.split('-').map(Number);
  const monthName = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(year, month - 1)));
  const updated = top.updatedAt ? new Date(top.updatedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }) : 'unavailable for supplied seed data';
  document.getElementById('report-dates').textContent = `Data month: ${monthName} · Last updated: ${updated}`;
  metrics('hot-metrics', [
    ['Counties', int(hot.rows.length)], ['Median days on market', int(median(hot.rows.map(row => row.median_dom)))],
    ...['Hot', 'Warm', 'Mild'].map(tier => [`${tier} counties`, int(hot.rows.filter(row => row.tier === tier).length)])
  ]);
  metrics('main-metrics', [
    ['Counties', int(main.rows.length)], ['Median days on market', int(median(main.rows.map(row => row.median_dom)))],
    ['Median list price', money(median(main.rows.map(row => row.median_list_price)))]
  ]);
  map('hot', hot.rows, states, true);
  map('main', main.rows, states, false);
  table('hot', hot.rows, true, hot.dataMonth);
  table('main', main.rows, false, main.dataMonth);
} catch (error) {
  console.error('Unable to load market report:', error);
  const message = document.getElementById('report-error');
  message.textContent = 'The interactive market data could not be loaded. Please try again later.';
  message.hidden = false;
}

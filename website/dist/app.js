import { STATUS, COLUMNS, DEMO_WELLS, parseCSV, loadWells, filterWells, toCSV } from './data.js';

const $ = (id) => document.getElementById(id);
const paths = {
  map: '<path d="m2 5 7-2 6 3 7-2v15l-7 2-6-3-7 2zM9 3v15m6-12v15"/>',
  grid: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M10 10v10"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2m0 3v.1"/>',
  cube: '<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10"/>',
  focus:
    '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
  sort: '<path d="M8 20V4L4 8m12-4v16l4-4"/>',
  overview:
    '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  droplet: '<path d="M12 3c-2 4-7 8-7 12a7 7 0 0 0 14 0c0-4-5-8-7-12Z"/><path d="M8 15a4 4 0 0 0 4 4"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
  report: '<path d="M14 3H5v18h14V8l-5-5Z"/><path d="M14 3v5h5M8 17v-3m4 3v-6m4 6v-4"/>',
  book: '<path d="M12 5v16m0-16C8 2 4 3 3 4v15c3-1 6-1 9 2 3-3 6-3 9-2V4c-3-1-6-1-9 1Z"/>',
  upload: '<path d="M12 16V3m-5 5 5-5 5 5M4 15v6h16v-6"/>',
  download: '<path d="M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  shield: '<path d="m12 3 8 3v6c0 5-5 8-8 9-3-1-8-4-8-9V6l8-3Z"/><path d="m8 12 3 3 5-6"/>',
  flag: '<path d="M5 21V4c5-4 9 4 15 0v10c-6 4-10-4-15 0"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  sparkles: '<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Zm7 0v4m-2-2h4"/>',
  flask: '<path d="M9 3h6M10 3v7L4 20h16l-6-10V3M7 15h10"/>',
  expand: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
  search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  'chevron-left': '<path d="m14 6-6 6 6 6"/>',
  'chevron-right': '<path d="m10 6 6 6-6 6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  file: '<path d="M14 3H5v18h14V8l-5-5Z"/><path d="M14 3v5h5M8 12h8m-8 4h6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.2"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
};
const icon = (name) =>
  `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths.info}</svg>`;
document.querySelectorAll('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
const escape = (text) =>
  String(text).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const state = {
  wells: DEMO_WELLS.map((w) => ({ ...w })),
  demo: true,
  filename: '',
  view: 'overview',
  status: 'all',
  search: '',
  page: 1,
};
let toastTimer, selectedWell;
const pageSize = 10;
function notify(message) {
  const toast = $('toast');
  clearTimeout(toastTimer);
  toast.textContent = '';
  requestAnimationFrame(() => {
    toast.textContent = message;
    toast.classList.add('is-visible');
  });
  toastTimer = setTimeout(() => {
    toast.classList.remove('is-visible');
    toast.textContent = '';
  }, 5500);
}
function badge(status) {
  return `<span class="status-badge status-${status}"><i class="status-dot ${status}-dot"></i>${STATUS[status].label}</span>`;
}
function dateLabel(value) {
  return value
    ? new Date(value + 'T00:00:00Z').toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      })
    : 'Not provided';
}
function filtered() {
  return filterWells(state.wells, state.search, state.status);
}

import { cityStyle } from './city.js';
const statuses = Object.keys(STATUS);
const symbol = { red: '!', amber: '–', green: '✓', unknown: '?' };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reduced) {
  $('animate').checked = false;
  $('animate').disabled = true;
}
// ฉายค่าพิกัดตามขอบเขตของแผนที่เว็บ
const coordinates = (w) => [w.longitude, Math.min(85.051129, Math.max(-85.051129, w.latitude))];
let city,
  flat,
  three = true,
  current = [],
  active = null,
  pins = [],
  frame = 0;
const surface = $('well-map');
const overlay = document.createElement('div');
overlay.className = 'overlay';
surface.after(overlay);
const coordKey = (w) => w.longitude + ',' + w.latitude;

// เตรียมแผนที่และโหมดสำรอง
function setupMap() {
  try {
    if (!window.maplibregl || !document.createElement('canvas').getContext('webgl2')) return fallback();
    city = new maplibregl.Map({
      container: surface,
      style: cityStyle,
      center: [100.514, 13.727],
      zoom: 14.65,
      pitch: 47,
      bearing: -18,
      cooperativeGestures: matchMedia('(pointer:coarse)').matches,
      maxPitch: 70,
      attributionControl: false,
      fadeDuration: 160,
      renderWorldCopies: false,
    });
    city.addControl(new maplibregl.AttributionControl({ compact: true }));
    city.on('move', updatePins);
    city.on('resize', updatePins);
    city.on('load', () => {
      applyLayers();
      updatePins();
    });
    city.on('click', () => select(null));
    let errors = 0;
    city.on('error', (e) => {
      if (!city) return;
      if (e.sourceId === 'city' && (!e.tile || ++errors > 5)) fallback();
    });
    surface.querySelector('canvas')?.addEventListener('webglcontextlost', fallback, { once: true });
  } catch (err) {
    console.warn(err);
    fallback();
  }
  syncMode();
}
function fallback() {
  if (flat) return;
  const prev = city;
  city = null;
  prev?.remove();
  three = false;
  syncMode();
  $('tilt').disabled = true;
  $('tilt').title = '3D requires WebGL and access to OpenFreeMap';
  $('layers').disabled = true;
  $('compass').disabled = true;
  $('options').hidden = true;
  flat = L.map(surface, {
    zoomControl: false,
    zoomAnimation: false,
    scrollWheelZoom: true,
    dragging: !L.Browser.mobile,
  }).setView([13.727, 100.514], 13);
  const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(flat);
  tiles.on('tileerror', () => message('Background map unavailable. Use the well list to inspect records.'));
  flat.on('move', updatePins);
  flat.on('click', () => select(null));
  notify('Using the 2D map. 3D requires WebGL and access to OpenFreeMap.');
  fitMap();
}
function applyLayers() {
  if (!city?.getLayer('towers')) return;
  const visible = (id, yes) => city.setLayoutProperty(id, 'visibility', yes ? 'visible' : 'none');
  visible('towers', three && $('buildings').checked);
  visible('blocks', $('buildings').checked);
  for (const id of ['roads', 'places', 'rivers']) visible(id, $('labels').checked);
}
function syncMode() {
  $('flat').setAttribute('aria-pressed', String(!three));
  $('tilt').setAttribute('aria-pressed', String(three));
  overlay.classList.toggle('angled', three);
  applyLayers();
}
function mode(value) {
  if (!city || three === value) return;
  three = value;
  syncMode();
  city.dragRotate[three ? 'enable' : 'disable']();
  city.touchZoomRotate[three ? 'enableRotation' : 'disableRotation']();
  city.touchPitch[three ? 'enable' : 'disable']();
  city.easeTo({ pitch: three ? 47 : 0, bearing: three ? -18 : 0, duration: reduced ? 0 : 640 });
}
function project(w) {
  return flat ? flat.latLngToContainerPoint(coordinates(w).reverse()) : city.project(coordinates(w));
}
let refit = false;
function fitMap() {
  if (!surface.clientWidth) {
    refit = true;
    return;
  }
  if (flat) flat.invalidateSize();
  else city?.resize();
  if (!current.length) return;
  if (state.demo && current.length === DEMO_WELLS.length && city) {
    const size = Math.min(
      surface.clientWidth / 1000,
      (surface.clientHeight - (innerWidth <= 820 ? 96 : 0)) / 760,
    );
    city.jumpTo({
      center: [100.515, 13.7255],
      zoom: (surface.clientWidth < 560 ? 14.1 : 14.27) + Math.log2(size),
      bearing: three ? -18 : 0,
      pitch: three ? 47 : 0,
    });
  } else if (flat) {
    flat.fitBounds(
      current.map((w) => coordinates(w).reverse()),
      {
        paddingTopLeft: [40, 100],
        paddingBottomRight: innerWidth <= 820 ? [40, 145] : [80, 96],
        maxZoom: 16,
        animate: false,
      },
    );
  } else if (city) {
    const bounds = new maplibregl.LngLatBounds();
    current.forEach((w) => bounds.extend(coordinates(w)));
    const h = surface.clientHeight;
    city.fitBounds(bounds, {
      maxZoom: 16,
      padding: {
        top: Math.min(155, h * 0.26),
        bottom: innerWidth <= 820 ? 160 : Math.min(100, h * 0.2),
        left: 40,
        right: innerWidth <= 820 ? 40 : 82,
      },
      pitch: three ? 42 : 0,
      bearing: 0,
      duration: 0,
    });
  }
  updatePins();
}
function focusWell(w) {
  if (flat) flat.setView(coordinates(w).reverse(), Math.max(flat.getZoom(), 15), { animate: false });
  else
    city?.easeTo({
      center: coordinates(w),
      zoom: Math.max(city.getZoom(), 15.7),
      offset: [0, 50],
      duration: reduced ? 0 : 550,
    });
}
function message(text) {
  $('map-message').hidden = !text;
  $('map-message').textContent = text;
}
function updatePins() {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    placePins();
  });
}
// รวมจุดที่ซ้อนกันและให้บ่อสีแดงแสดงก่อน
function placePins() {
  const width = surface.clientWidth,
    height = surface.clientHeight;
  if (!width || (!city && !flat)) return;
  $('compass').firstElementChild.style.transform = 'rotate(' + -(city?.getBearing() || 0) + 'deg)';
  const groups = new Map(),
    gap = width < 540 ? 35 : 41;
  const key = (x, y) => Math.floor(x / gap) + ',' + Math.floor(y / gap);
  for (const w of current) {
    const { x, y } = project(w);
    if (!Number.isFinite(x + y) || x < -40 || x > width + 40 || y < -40 || y > height + 70) continue;
    let hit;
    for (let dx = -1; dx <= 1 && !hit; dx++)
      for (let dy = -1; dy <= 1 && !hit; dy++) {
        const g = groups.get(key(x + dx * gap, y + dy * gap));
        if (g && (Math.hypot(g.x - x, g.y - y) < gap || (!dx && !dy))) hit = g;
      }
    if (hit) hit.items.push(w);
    else groups.set(key(x, y), { x, y, items: [w] });
  }
  let i = 0;
  for (const group of groups.values()) {
    const { items, x, y } = group;
    const w = items.includes(active)
      ? active
      : items.reduce((a, b) => (statuses.indexOf(a.status) <= statuses.indexOf(b.status) ? a : b));
    let pin = pins[i++];
    if (!pin) {
      pin = document.createElement('button');
      pins.push(pin);
      overlay.append(pin);
      pin.innerHTML = '<i></i><b></b><span></span>';
      pin.onclick = () => {
        const { items, w } = pin.group;
        if (items.length > 1) return cluster(items);
        select(w, true);
      };
    }
    pin.group = { items, w };
    pin.hidden = false;
    const status = items.some((v) => v.status === 'red') ? 'red' : w.status;
    const count = items.length;
    const name =
      count > 1
        ? count + ' wells' + (status === 'red' ? ' including red' : '')
        : w.id + ' · ' + w.name + ' · ' + STATUS[status].label;
    if (pin.title !== name || pin.key !== w.id || pin.status !== status) {
      pin.key = w.id;
      pin.status = status;
      pin.title = name;
      pin.setAttribute('aria-label', name);
      pin.querySelector('b').textContent = count > 1 ? count : symbol[status];
      pin.querySelector('span').textContent = w.id;
    }
    pin.className =
      'well-marker ' + status + (items.includes(active) ? ' active' : '') + (count > 1 ? ' cluster' : '');
    pin.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
  }
  for (; i < pins.length; i++) pins[i].hidden = true;
  const card = $('callout');
  card.hidden = !active;
  if (active) {
    const { x, y } = project(active);
    card.hidden = x < 0 || x > width || y < 0 || y > height;
    const top = y - card.offsetHeight - (three ? (innerWidth <= 820 ? 52 : 74) : 42);
    card.style.left = Math.max(8, Math.min(width - card.offsetWidth - 8, x - card.offsetWidth / 2)) + 'px';
    card.style.top = (top < 80 ? y + 14 : top) + 'px';
  }
}
function cluster(items) {
  if (items.some((w) => coordKey(w) !== coordKey(items[0])) && (city?.getZoom() ?? flat.getZoom()) < 18) {
    if (city)
      city.easeTo({ center: coordinates(items[0]), zoom: city.getZoom() + 2, duration: reduced ? 0 : 400 });
    else flat.setView([items[0].latitude, items[0].longitude], flat.getZoom() + 2);
    return;
  }
  const dialog = $('group-dialog');
  $('group-list').innerHTML = items.map((w) => row(w)).join('');
  dialog.showModal();
}
function select(w, focus = false) {
  active = w;
  document
    .querySelectorAll('.record')
    .forEach((el) => el.classList.toggle('chosen', el.dataset.locate === w?.id));
  if (w) {
    $('callout').innerHTML =
      '<button class="dismiss" aria-label="Dismiss well" id="dismiss">' +
      icon('close') +
      '</button><button class="show" data-well-id="' +
      escape(w.id) +
      '"><small class="' +
      w.status +
      '">' +
      escape(w.id) +
      ' · ' +
      STATUS[w.status].label +
      '</small><strong>' +
      escape(w.name) +
      '</strong><span>' +
      escape(w.district) +
      ' · ' +
      depth(w) +
      '</span><span class="more">View well details →</span></button>';
    $('dismiss').onclick = () => select(null);
    if (focus) focusWell(w);
  }
  updatePins();
}

// ตารางและรายการใช้ข้อมูลที่กรองร่วมกัน
const depth = (w) => (w.depth_m === null ? 'Not provided' : w.depth_m + ' m');
const empty =
  '<div class="empty">No matching wells <button class="text-button" data-clear>Clear filters</button></div>';
function row(w) {
  return `<button class="record ${w.status}" data-locate="${escape(w.id)}">
 <i aria-label="${STATUS[w.status].label}">${icon('droplet')}</i><span><strong>${escape(w.name)}</strong><small>${escape(w.id)} · ${escape(w.district)}</small></span>
 <small>${depth(w)}</small>${icon('chevron-right')}</button>`;
}
function list() {
  const sort = $('sort').value;
  const order = [...current].sort((a, b) => {
    if (sort === 'status') return statuses.indexOf(a.status) - statuses.indexOf(b.status);
    if (sort === 'depth') return (b.depth_m ?? -1) - (a.depth_m ?? -1);
    return a[sort].localeCompare(b[sort], 'en', { numeric: true });
  });
  $('directory-list').innerHTML = order.map(row).join('') || empty;
  $('directory-list').scrollTop = 0;
  if (active) select(active);
}
function table() {
  const start = (state.page - 1) * pageSize,
    pages = Math.max(1, Math.ceil(current.length / pageSize));
  $('well-table').innerHTML =
    current
      .slice(start, start + pageSize)
      .map(
        (w) => `
 <tr><td><button class="text-button" data-well-id="${escape(w.id)}">${escape(w.name)}</button><small>${escape(w.id)}</small></td>
 <td>${escape(w.district)}</td><td>${badge(w.status)}</td><td>${depth(w)}</td><td>${dateLabel(w.last_sampled)}</td>
 <td><button class="text-button" data-locate="${escape(w.id)}">${icon('pin')}Map</button></td></tr>`,
      )
      .join('') || '<tr><td colspan="6">' + empty + '</td></tr>';
  $('pagination-summary').textContent = current.length
    ? start + 1 + '–' + Math.min(start + pageSize, current.length) + ' of ' + current.length + ' wells'
    : '0 wells';
  $('page-label').textContent = state.page + ' / ' + pages;
  $('previous-page').disabled = state.page === 1;
  $('next-page').disabled = state.page >= pages;
}
$('legend').innerHTML =
  '<button data-status="all">All</button>' +
  statuses
    .map((s) => `<button data-status="${s}"><i class="status-dot ${s}-dot"></i>${STATUS[s].label}</button>`)
    .join('');
$('stats').innerHTML = statuses
  .map(
    (s) =>
      `<button class="${s}" data-status="${s}"><strong></strong><span>${STATUS[s].label}</span></button>`,
  )
  .join('');
function render() {
  current = filtered();
  if (!current.includes(active)) select(null);
  $('stat-total').textContent = state.wells.length.toLocaleString();
  $('dataset-title').textContent = $('source').textContent = state.demo ? 'Sample data' : 'Imported CSV';
  $('about-title').textContent = state.demo ? 'Sample data' : state.filename;
  $('dataset-description').textContent = state.demo
    ? 'These fictional wells illustrate the interface. Import your CSV to review your own locations.'
    : 'The current dataset contains ' +
      state.wells.length +
      ' imported wells. Restoring the sample will replace them.';
  $('banner-action').textContent = state.demo ? 'Import CSV' : 'Restore sample';
  $('map-caption').textContent = state.demo ? 'Bangkok, Thailand' : state.filename;
  $('bar').innerHTML = statuses
    .map((s) => {
      const n = state.wells.filter((w) => w.status === s).length;
      document.querySelector('#stats .' + s + ' strong').textContent = n;
      return n ? `<i class="${s}" style="flex:${n}"></i>` : '';
    })
    .join('');
  $('list-count').textContent = $('table-count').textContent = current.length;
  $('map-count').textContent = current.length === state.wells.length ? '' : current.length + ' shown';
  $('status-filter').value = state.status;
  $('inventory-search').value = $('well-search').value = state.search;
  document
    .querySelectorAll('[data-status]')
    .forEach((el) => el.setAttribute('aria-pressed', String(el.dataset.status === state.status)));
  message(
    current.some((w) => Math.abs(w.latitude) > 85.051129)
      ? 'Polar wells are shown at the map edge. See Inventory for exact coordinates.'
      : '',
  );
  if (!current.length) {
    $('map-message').hidden = false;
    $('map-message').innerHTML = empty;
  }
  list();
  table();
  updatePins();
}
function filter(status, query) {
  state.page = 1;
  state.status = status;
  state.search = query;
  render();
  fitMap();
}
const views = {
  overview: 'Map explorer',
  inventory: 'Well inventory',
  reports: 'Reports',
  guide: 'Data guide',
};
function setView(view) {
  if (!Object.hasOwn(views, view)) view = 'overview';
  state.view = view;
  $('page-title').textContent = views[view];
  $('subpages').hidden = view === 'overview';
  document
    .querySelectorAll('[data-view]')
    .forEach((el) => el.setAttribute('aria-pressed', String(el.dataset.view === view)));
  document.querySelectorAll('.view-panel').forEach((el) => (el.hidden = el.id !== view + '-view'));
  history.replaceState(null, '', '#' + view);
  window.scrollTo(0, 0);
  if (view === 'overview') {
    city?.resize();
    flat?.invalidateSize();
    if (refit) {
      fitMap();
      refit = false;
    }
    updatePins();
  }
}
function showWell(id) {
  const w = state.wells.find((w) => w.id === id);
  if (!w) return;
  selectedWell = w;
  $('detail-id').textContent = w.id;
  $('detail-title').textContent = w.name;
  $('detail-body').innerHTML =
    `${badge(w.status)}<dl class="detail-fields"><div><dt>District</dt><dd>${escape(w.district)}</dd></div><div><dt>Well depth</dt><dd>${w.depth_m === null ? 'Not provided' : w.depth_m + ' m'}</dd></div><div><dt>Latitude</dt><dd>${w.latitude}</dd></div><div><dt>Longitude</dt><dd>${w.longitude}</dd></div><div><dt>Last sampled</dt><dd>${dateLabel(w.last_sampled)}</dd></div><div><dt>Source</dt><dd>${state.demo ? 'Fictional sample' : escape(state.filename)}</dd></div></dl><p class="detail-explanation">${w.status === 'unknown' ? 'No status was provided for this well.' : `This well is marked ${STATUS[w.status].label.toLowerCase()} in the ${state.demo ? 'sample' : 'uploaded'} data.`} No contamination prediction has been made.</p>`;
  if (!$('detail-dialog').open) {
    $('detail-dialog').showModal();
  }
}
function download(name, text) {
  const url = URL.createObjectURL(new Blob(['\uFEFF', text], { type: 'text/csv;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function exportWells(redOnly = false) {
  const list = redOnly ? state.wells.filter((w) => w.status === 'red') : filtered();
  if (!list.length) {
    notify('There are no wells to export with this filter.');
    return;
  }
  download(redOnly ? 'red_wells.csv' : 'sawas_wells.csv', toCSV(list));
  const isFiltered = !redOnly && (state.status !== 'all' || state.search.trim());
  notify(
    `Exported ${list.length} ${redOnly ? 'red ' : isFiltered ? 'filtered ' : ''}${state.demo ? 'sample ' : ''}well records.`,
  );
}
function template() {
  download(
    'sawas_template.csv',
    'id,name,latitude,longitude,status,district,depth_m,last_sampled\r\nEXAMPLE-001,Fictional example well,13.7563,100.5018,unknown,Example district,,\r\n',
  );
}
function openUpload() {
  $('upload-error').hidden = true;
  $('csv-file').value = '';
  $('upload-dialog').showModal();
}

async function importFile(file) {
  if (!file) return;
  try {
    if (!file.name.toLowerCase().endsWith('.csv'))
      throw new Error('Choose a .csv file. Excel workbooks and images are not supported.');
    if (file.size > 5 * 1024 * 1024)
      throw new Error('This file is larger than 5 MB. Export a smaller CSV and try again.');
    const bytes = await file.arrayBuffer();
    let text;
    try {
      text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    } catch {
      throw new Error('The file is not valid UTF-8 text. Save it as UTF-8 CSV and try again.');
    }
    const wells = loadWells(text);
    state.wells = wells;
    state.demo = false;
    state.filename = file.name;
    state.status = 'all';
    state.search = '';
    state.page = 1;
    render();
    setView('overview');
    fitMap();
    $('upload-dialog').close();
    const headers = parseCSV(text)[0].map((h) => h.trim().toLowerCase());
    const extras = headers.filter((h) => !COLUMNS.includes(h));
    notify(
      `Imported ${wells.length} wells. Previous records replaced.${extras.length ? ' Extra columns were not imported; use the template to see supported fields.' : ''}`,
    );
  } catch (error) {
    $('upload-error').textContent = error.message;
    $('upload-error').hidden = false;
    $('csv-file').value = '';
  }
}

document
  .querySelectorAll('.close-dialog')
  .forEach((button) => (button.onclick = () => $('upload-dialog').close()));
$('close-detail').onclick = () => $('detail-dialog').close();
document.querySelectorAll('dialog').forEach((dialog) => {
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        dialog.close();
    }
  });
});
$('csv-file').onchange = (e) => importFile(e.target.files[0]);
const drop = $('drop-zone');
['dragenter', 'dragover'].forEach((event) =>
  drop.addEventListener(event, (e) => {
    e.preventDefault();
    drop.classList.add('drag-over');
  }),
);
['dragleave', 'drop'].forEach((event) =>
  drop.addEventListener(event, (e) => {
    e.preventDefault();
    drop.classList.remove('drag-over');
  }),
);
drop.addEventListener('drop', (e) => importFile(e.dataTransfer.files[0]));

// เชื่อมปุ่มควบคุมแผนที่และการนำเข้าข้อมูล
function locate(w) {
  if (!w) return;
  if (!current.includes(w)) filter('all', '');
  setView('overview');
  select(w, true);
  requestAnimationFrame(() => $('callout').querySelector('.show')?.focus({ preventScroll: true }));
}
document.addEventListener('click', (e) => {
  const button = e.target.closest('button');
  if (!$('options').contains(e.target) && button !== $('layers')) layers(false);
  if (!button) return;
  const d = button.dataset;
  if (d.view) setView(d.view);
  if (d.status) filter(d.status === state.status ? 'all' : d.status, state.search);
  if ('clear' in d) filter('all', '');
  if (d.wellId) showWell(d.wellId);
  if (d.locate) {
    if ($('group-dialog').open) {
      $('group-dialog').close();
      showWell(d.locate);
    } else locate(state.wells.find((w) => w.id === d.locate));
  }
});
document.querySelector('.brand').onclick = (e) => {
  e.preventDefault();
  setView('overview');
};
document.querySelector('.skip').onclick = (e) => {
  e.preventDefault();
  $('main').focus();
};
window.onhashchange = () => setView(location.hash.slice(1));
$('detail-map').onclick = () => {
  $('detail-dialog').close();
  locate(selectedWell);
};
$('group-dialog').onclose = () => $('group-list').replaceChildren();
$('close-group').onclick = () => $('group-dialog').close();
$('previous-page').onclick = () => {
  state.page--;
  table();
};
$('next-page').onclick = () => {
  state.page++;
  table();
};
$('sort').onchange = list;
$('status-filter').onchange = (e) => filter(e.target.value, state.search);
for (const id of ['well-search', 'inventory-search'])
  $(id).oninput = (e) => filter(state.status, e.target.value);
$('view-red').onclick = () => {
  filter('red', '');
  setView('inventory');
};
$('upload-button').onclick = openUpload;
$('guide-template').onclick = $('dialog-template').onclick = template;
$('export-button').onclick = $('export-filter').onclick = () => exportWells();
$('download-all-report').onclick = () => download('sawas_wells.csv', toCSV(state.wells));
$('download-red-report').onclick = () => exportWells(true);
$('source').onclick = $('dataset-title').onclick = () => $('about').showModal();
$('close-about').onclick = () => $('about').close();
$('banner-action').onclick = () => {
  $('about').close();
  if (state.demo) return openUpload();
  state.wells = DEMO_WELLS.map((w) => ({ ...w }));
  state.demo = true;
  state.filename = '';
  filter('all', '');
  notify('Sample data restored.');
};
function layers(open) {
  $('options').hidden = !open;
  $('layers').setAttribute('aria-expanded', String(open));
}
$('layers').onclick = () => layers($('options').hidden);
$('buildings').onchange = $('labels').onchange = applyLayers;
$('wellnames').onchange = (e) => overlay.classList.toggle('names', e.target.checked);
$('animate').onchange = (e) => overlay.classList.toggle('still', !e.target.checked);
$('flat').onclick = () => mode(false);
$('tilt').onclick = () => mode(true);
$('zoom-in').onclick = () => (city || flat).zoomIn();
$('zoom-out').onclick = () => (city || flat).zoomOut();
$('compass').onclick = () => city?.resetNorth();
$('fit-map').onclick = () => {
  select(null);
  fitMap();
};
$('expand').onclick = () => {
  const expanded = $('overview-view').classList.toggle('expanded');
  $('expand').setAttribute('aria-pressed', String(expanded));
  $('expand').setAttribute('aria-label', expanded ? 'Restore map' : 'Expand map');
  fitMap();
};
document.addEventListener('keydown', (e) => {
  if (document.querySelector('dialog[open]')) return;
  if (e.key === 'Escape') {
    if (!$('options').hidden) {
      layers(false);
      $('layers').focus();
    } else if (active) select(null);
    else if ($('overview-view').classList.contains('expanded')) $('expand').click();
  }
  if (e.key === '/' && !e.ctrlKey && !e.metaKey && e.target.tagName !== 'INPUT') {
    e.preventDefault();
    if (state.view !== 'inventory') setView('overview');
    $(state.view === 'inventory' ? 'inventory-search' : 'well-search').focus();
  }
});
render();
setupMap();
fitMap();
setView(location.hash.slice(1));
window.addEventListener('resize', fitMap);

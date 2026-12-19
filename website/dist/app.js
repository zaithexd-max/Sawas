import { STATUS, COLUMNS, DEMO_WELLS, parseCSV, loadWells, filterWells, toCSV } from './data.js';

const $ = id => document.getElementById(id);
const paths = {
  overview:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  droplet:'<path d="M12 3c-2 4-7 8-7 12a7 7 0 0 0 14 0c0-4-5-8-7-12Z"/><path d="M8 15a4 4 0 0 0 4 4"/>',
  layers:'<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
  report:'<path d="M14 3H5v18h14V8l-5-5Z"/><path d="M14 3v5h5M8 17v-3m4 3v-6m4 6v-4"/>',
  book:'<path d="M12 5v16m0-16C8 2 4 3 3 4v15c3-1 6-1 9 2 3-3 6-3 9-2V4c-3-1-6-1-9 1Z"/>',
  upload:'<path d="M12 16V3m-5 5 5-5 5 5M4 15v6h16v-6"/>',
  download:'<path d="M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  shield:'<path d="m12 3 8 3v6c0 5-5 8-8 9-3-1-8-4-8-9V6l8-3Z"/><path d="m8 12 3 3 5-6"/>',
  flag:'<path d="M5 21V4c5-4 9 4 15 0v10c-6 4-10-4-15 0"/>',
  eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  sparkles:'<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Zm7 0v4m-2-2h4"/>',
  flask:'<path d="M9 3h6M10 3v7L4 20h16l-6-10V3M7 15h10"/>',
  expand:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
  search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
  chevron:'<path d="m6 9 6 6 6-6"/>',
  'chevron-left':'<path d="m14 6-6 6 6 6"/>',
  'chevron-right':'<path d="m10 6 6 6-6 6"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  file:'<path d="M14 3H5v18h14V8l-5-5Z"/><path d="M14 3v5h5M8 12h8m-8 4h6"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.2"/>',
  pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>'
};
const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths.info}</svg>`;
document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
const escape = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const state = { wells: DEMO_WELLS.map(w => ({...w})), demo: true, filename: '', view: 'overview', status: 'all', search: '', page: 1 };
let map, markerGroup, toastTimer, selectedWell, lastFocused;
const markers = new Map();
const pageSize = 6;

function notify(message) {
  const toast = $('toast');
  clearTimeout(toastTimer);
  toast.textContent = '';
  requestAnimationFrame(() => { toast.textContent = message; toast.classList.add('is-visible'); });
  toastTimer = setTimeout(() => { toast.classList.remove('is-visible'); toast.textContent = ''; }, 5500);
}
function badge(status) { return `<span class="status-badge status-${status}"><i class="status-dot ${status}-dot"></i>${STATUS[status].label}</span>`; }
function dateLabel(value) { return value ? new Date(value + 'T00:00:00Z').toLocaleDateString('en-GB', { day:'2-digit',month:'short',year:'numeric',timeZone:'UTC' }) : 'Not provided'; }
function filtered() { return filterWells(state.wells, state.search, state.status); }

// อัปเดตภาพรวมและตัวกรองจากข้อมูลชุดเดียวกัน
function render() {
  const counts = Object.fromEntries(Object.keys(STATUS).map(s => [s, state.wells.filter(w => w.status === s).length]));
  $('stat-total').textContent = state.wells.length.toLocaleString();
  $('stat-red').innerHTML = `${counts.red}<span class="stat-tag red-tag">Review</span>`;
  $('stat-amber').textContent = counts.amber;
  $('stat-green').textContent = counts.green;
  $('stat-unknown-note').textContent = `${counts.unknown} ${counts.unknown === 1 ? 'well remains' : 'wells remain'} unclassified`;
  const districts = new Set(state.wells.map(w => w.district).filter(d => d !== 'Not provided')).size;
  $('stat-total-note').textContent = districts ? `Across ${districts} ${state.demo ? 'sample ' : ''}${districts === 1 ? 'district' : 'districts'}` : 'Imported well locations';
  $('nav-count').textContent = state.wells.length;
  $('map-dataset-tag').textContent = state.demo ? 'Sample data' : 'Your CSV';
  $('map-caption').textContent = state.demo ? 'Bangkok area · illustrative locations' : 'Imported well locations';
  $('dataset-title').textContent = state.demo ? 'You’re exploring a sample workspace.' : `Loaded: ${state.filename}`;
  $('dataset-description').textContent = state.demo ? 'These 24 fictional wells show how Sawas works. No live measurements or predictions.' : `${state.wells.length.toLocaleString()} wells · source statuses only · stored in this tab until reload.`;
  $('banner-action').innerHTML = state.demo ? `Use your data${icon('upload')}` : 'Reset to sample';
  $('red-count-badge').textContent = counts.red;
  const red = state.wells.filter(w => w.status === 'red').slice(0,3);
  $('priority-list').innerHTML = red.length ? red.map(w => `<button class="priority-item" data-well-id="${escape(w.id)}"><span class="priority-number">!</span><span><strong>${escape(w.name)}</strong><small>${escape(w.id)} · ${escape(w.district)}</small></span>${icon('chevron-right')}</button>`).join('') : '<div class="no-red"><strong>No wells marked red.</strong>Your source data has no red labels.</div>';
  document.querySelectorAll('[data-map-status]').forEach(button => { const active = button.dataset.mapStatus === state.status; button.classList.toggle('selected',active); button.setAttribute('aria-pressed', String(active)); });
  $('status-filter').value = state.status;
  $('well-search').value = state.search;
  renderTable(); renderMap();
}

function renderTable() {
  const list = filtered(), pages = Math.max(1,Math.ceil(list.length / pageSize));
  state.page = Math.min(state.page,pages);
  const start = (state.page - 1) * pageSize;
  $('table-count').textContent = list.length;
  $('well-table').innerHTML = list.length ? list.slice(start,start+pageSize).map(w => `<tr><td><div class="well-cell"><span class="well-cell-icon">${icon('droplet')}</span><div><button data-well-id="${escape(w.id)}">${escape(w.name)}</button><small>${escape(w.id)}</small></div></div></td><td>${escape(w.district)}</td><td>${badge(w.status)}</td><td>${w.depth_m === null ? 'Not provided' : `${w.depth_m} m`}</td><td>${dateLabel(w.last_sampled)}</td><td><button class="icon-button row-more" data-well-id="${escape(w.id)}" aria-label="Details for ${escape(w.name)}">${icon('chevron-right')}</button></td></tr>`).join('') : '<tr><td colspan="6" class="empty-cell">No wells match these filters.<button id="reset-filters">Clear filters</button></td></tr>';
  $('pagination-summary').textContent = list.length ? `Showing ${start + 1}–${Math.min(start+pageSize,list.length)} of ${list.length} wells` : 'Showing 0 wells';
  $('page-label').textContent = `Page ${state.page} of ${pages}`;
  $('previous-page').disabled = state.page === 1;
  $('next-page').disabled = state.page === pages;
}

function setupMap() {
  if (!window.L) { $('map-fallback').hidden = false; return; }
  map = L.map('well-map',{ zoomControl:false, scrollWheelZoom:false, preferCanvas:true }).setView([13.79,100.55],11);
  L.control.zoom({position:'topright'}).addTo(map);
  const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{ attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',maxZoom:19 }).addTo(map);
  let errors = 0;
  tiles.on('tileerror', () => {
    if (++errors > 2 && !document.querySelector('.tile-warning')) {
      const warning = document.createElement('div'); warning.className='tile-warning'; warning.textContent='Basemap unavailable. Well markers and records still work.'; warning.setAttribute('role','status'); $('well-map').parentElement.append(warning);
    }
  });
  tiles.on('tileload',()=>{document.querySelector('.tile-warning')?.remove();errors=0;});
  markerGroup = L.layerGroup().addTo(map);
}

function renderMap() {
  const list = filtered(); $('map-count').textContent = `${list.length} locations`;
  if (!map) return;
  markerGroup.clearLayers(); markers.clear();
  const symbols = {red:'!',amber:'•',green:'✓',unknown:'?'};
  list.forEach(w => {
    const marker = L.marker([w.latitude,w.longitude], { keyboard:false, icon:L.divIcon({className:`well-marker marker-${w.status}`,html:`<span class="marker-inner" style="background:${STATUS[w.status].color}">${symbols[w.status]}</span>`,iconSize:[23,23],iconAnchor:[11,11]}), zIndexOffset:w.status === 'red' ? 1000 : 0 });
    const popup = document.createElement('div');
    const title = document.createElement('div'); title.className='popup-name'; title.textContent=w.name;
    const id = document.createElement('div'); id.className='popup-id'; id.textContent=`${w.id} · ${w.district}`;
    const status = document.createElement('div'); status.innerHTML=badge(w.status);
    const button=document.createElement('button'); button.className='popup-button';button.textContent='View well details';button.onclick=()=>showWell(w.id);
    popup.append(title,id,status,button); marker.bindPopup(popup).addTo(markerGroup);markers.set(w.id,marker);
  });
}
function fitMap() { if(!map) return; const list=filtered();if(!list.length) return;map.invalidateSize();map.fitBounds(L.latLngBounds(list.map(w=>[w.latitude,w.longitude])),{padding:[38,38],maxZoom:13}); }

function setFilter(status) { state.status=status;state.page=1;render();fitMap();notify(`${filtered().length} ${status==='all'?'wells':STATUS[status].label.toLowerCase()+' wells'} shown. Status labels come from the source data.`); }
const viewLabels = {overview:['Overview','Every well. A clearer view.','Monitor your wells, spot flagged locations, and plan your next field visit.'],inventory:['Well inventory','Your wells, in one place.','Find a record, check its source status, and explore the details.'],reports:['Reports','A useful view. A usable export.','Take your well records with you and see what’s coming next.'],guide:['Data guide','Start with a well-shaped dataset.','A simple CSV is all you need to bring your locations into view.']};
function setView(view) {
  if(!viewLabels[view])view='overview';state.view=view;
  document.querySelectorAll('.view-panel').forEach(panel=>panel.hidden=panel.id!==`${view}-view`);
  document.querySelectorAll('[data-view]').forEach(button=>{button.classList.toggle('active',button.dataset.view===view);if(button.dataset.view===view)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');});
  const [label,title,subtitle]=viewLabels[view];$('breadcrumb-current').textContent=label;$('page-title').textContent=title;$('page-subtitle').textContent=subtitle;
  const table=$('overview-inventory');(view==='inventory'?$('inventory-view'):$('overview-view')).append(table);table.classList.toggle('inventory-full',view==='inventory');
  if(location.hash!==`#${view}`)history.replaceState(null,'',`#${view}`);
  if(view==='overview')setTimeout(()=>{map?.invalidateSize();},100);
}

// เปิดข้อมูลบ่อโดยแสดงข้อความที่อัปโหลดอย่างปลอดภัย
function showWell(id) {
  const w=state.wells.find(w=>w.id===id);if(!w)return;selectedWell=w;
  $('detail-id').textContent=w.id;$('detail-title').textContent=w.name;
  $('detail-body').innerHTML=`${badge(w.status)}<dl class="detail-fields"><div><dt>District</dt><dd>${escape(w.district)}</dd></div><div><dt>Well depth</dt><dd>${w.depth_m===null?'Not provided':w.depth_m+' m'}</dd></div><div><dt>Latitude</dt><dd>${w.latitude}</dd></div><div><dt>Longitude</dt><dd>${w.longitude}</dd></div><div><dt>Last sampled</dt><dd>${dateLabel(w.last_sampled)}</dd></div><div><dt>Source</dt><dd>${state.demo?'Fictional sample':escape(state.filename)}</dd></div></dl><p class="detail-explanation">${w.status==='unknown'?'No status was provided for this well.':`This well is marked ${STATUS[w.status].label.toLowerCase()} in the ${state.demo?'sample':'uploaded'} data.`} No contamination prediction has been made.</p>`;
  if (!$('detail-dialog').open) { lastFocused = document.activeElement; $('detail-dialog').showModal(); }
}
function download(name, text) {
  const url=URL.createObjectURL(new Blob(['\uFEFF',text],{type:'text/csv;charset=utf-8'}));const anchor=document.createElement('a');anchor.href=url;anchor.download=name;document.body.append(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function exportWells(redOnly=false) {
  const list=redOnly?state.wells.filter(w=>w.status==='red'):filtered();
  if(!list.length){notify('There are no wells to export with this filter.');return;}
  download(redOnly?'red_wells.csv':'sawas_wells.csv',toCSV(list));
  const isFiltered = !redOnly && (state.status !== 'all' || state.search.trim());
  notify(`Exported ${list.length} ${redOnly?'red ':isFiltered?'filtered ':''}${state.demo?'sample ':''}well records.`);
}
function template() { download('sawas_template.csv','id,name,latitude,longitude,status,district,depth_m,last_sampled\r\nEXAMPLE-001,Fictional example well,13.7563,100.5018,unknown,Example district,,\r\n'); }
function openUpload() { $('upload-error').hidden=true;$('csv-file').value='';lastFocused=document.activeElement;$('upload-dialog').showModal(); }

async function importFile(file) {
  if(!file)return;
  try {
    if(!file.name.toLowerCase().endsWith('.csv'))throw new Error('Choose a .csv file. Excel workbooks and images are not supported.');
    if(file.size>5*1024*1024)throw new Error('This file is larger than 5 MB. Export a smaller CSV and try again.');
    const bytes=await file.arrayBuffer();let text;
    try{text=new TextDecoder('utf-8',{fatal:true}).decode(bytes);}catch{throw new Error('The file is not valid UTF-8 text. Save it as UTF-8 CSV and try again.');}
    const wells=loadWells(text);
    state.wells=wells;state.demo=false;state.filename=file.name;state.status='all';state.search='';state.page=1;
    render();setView('overview');fitMap();$('upload-dialog').close();
    const headers=parseCSV(text)[0].map(h=>h.trim().toLowerCase());
    const extras=headers.filter(h=>!COLUMNS.includes(h));
    notify(`Imported ${wells.length} wells. Previous records replaced.${extras.length?' Extra columns were not imported; use the template to see supported fields.':''}`);
  }catch(error){$('upload-error').textContent=error.message;$('upload-error').hidden=false;$('csv-file').value='';}
}

document.querySelectorAll('[data-view]').forEach(button=>button.onclick=()=>setView(button.dataset.view));
document.querySelector('.brand').onclick=e=>{e.preventDefault();setView('overview');};
window.addEventListener('hashchange',()=>{const hash=location.hash.slice(1);if(Object.hasOwn(viewLabels,hash))setView(hash);});
document.querySelectorAll('[data-map-status]').forEach(button=>button.onclick=()=>setFilter(button.dataset.mapStatus));
for(const id of ['upload-button','sidebar-upload'])$(id).onclick=openUpload;
for(const id of ['sidebar-template','guide-template','dialog-template'])$(id).onclick=template;
for(const id of ['export-button','download-all-report'])$(id).onclick=()=>{if(id==='download-all-report'){download('sawas_wells.csv',toCSV(state.wells));notify(`Exported all ${state.wells.length} wells.`);}else exportWells();};
$('download-red-report').onclick=()=>exportWells(true);
$('banner-action').onclick=()=>{if(state.demo)openUpload();else{state.wells=DEMO_WELLS.map(w=>({...w}));state.demo=true;state.filename='';state.search='';state.status='all';state.page=1;render();fitMap();notify('Sample workspace restored. Previously imported records are no longer loaded.');}};
document.querySelectorAll('.close-dialog').forEach(button=>button.onclick=()=>$('upload-dialog').close());
$('close-detail').onclick=()=>$('detail-dialog').close();
document.querySelectorAll('dialog').forEach(dialog=>{
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
  dialog.addEventListener('close',()=>{if(lastFocused&&lastFocused.isConnected&&typeof lastFocused.focus==='function'){lastFocused.focus();}lastFocused=null;});
});
$('csv-file').onchange=e=>importFile(e.target.files[0]);
const drop=$('drop-zone');['dragenter','dragover'].forEach(event=>drop.addEventListener(event,e=>{e.preventDefault();drop.classList.add('drag-over');}));['dragleave','drop'].forEach(event=>drop.addEventListener(event,e=>{e.preventDefault();drop.classList.remove('drag-over');}));drop.addEventListener('drop',e=>importFile(e.dataTransfer.files[0]));
$('status-filter').onchange=e=>setFilter(e.target.value);
$('well-search').oninput=e=>{state.search=e.target.value;state.page=1;renderTable();renderMap();};
$('previous-page').onclick=()=>{state.page--;renderTable();};$('next-page').onclick=()=>{state.page++;renderTable();};
$('fit-map').onclick=fitMap;
$('view-red').onclick=()=>{setFilter('red');setView('inventory');$('well-search').focus();};
document.addEventListener('click',e=>{const button=e.target.closest('[data-well-id]');if(button)showWell(button.dataset.wellId);if(e.target.id==='reset-filters'){state.search='';setFilter('all');}});
$('detail-map').onclick=()=>{if(!selectedWell)return;const w=selectedWell;lastFocused=null;$('detail-dialog').close();if(!filtered().some(item=>item.id===w.id)){state.search='';state.status='all';state.page=1;render();}setView('overview');setTimeout(()=>{map?.invalidateSize();map?.setView([w.latitude,w.longitude],14);markers.get(w.id)?.openPopup();$('well-map').scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});},150);};
document.querySelectorAll('.table-scroll').forEach(el=>{el.tabIndex=0;el.setAttribute('role','region');el.setAttribute('aria-label','Scrollable data table');});
setupMap();render();setView(location.hash.slice(1)||'overview');setTimeout(fitMap,150);
let resizeTimer;
window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(state.view==='overview')fitMap();},120);});

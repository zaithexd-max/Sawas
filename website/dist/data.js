export const STATUS = {
  red: { label: 'Red', description: 'Flagged in source data', color: '#df5360' },
  amber: { label: 'Amber', description: 'Watch status in source data', color: '#dca037' },
  green: { label: 'Green', description: 'Green status in source data', color: '#248b77' },
  unknown: { label: 'Unclassified', description: 'No status supplied', color: '#8692a7' }
};
export const COLUMNS = ['id', 'name', 'latitude', 'longitude', 'status', 'district', 'depth_m', 'last_sampled'];

// อ่าน CSV รวมช่องที่มีเครื่องหมายคำพูดและขึ้นบรรทัดใหม่
export function parseCSV(text) {
  text = text.replace(/^\uFEFF/, '');
  const rows = []; let row = [], field = '', quoted = false, closed = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') { quoted = false; closed = true; }
      else field += c;
    } else if (c === '"') {
      if (field || closed) throw new Error('Invalid quotation in CSV. Export the file as standard CSV and try again.');
      quoted = true;
    } else if (c === ',') { row.push(field); field = ''; closed = false; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      if (row.some(v => v.trim())) rows.push(row);
      row = []; field = ''; closed = false;
    } else {
      if (closed) throw new Error('Unexpected text after a quoted CSV value.');
      field += c;
    }
  }
  if (quoted) throw new Error('A quoted CSV value is missing its closing quotation mark.');
  row.push(field);
  if (row.some(v => v.trim())) rows.push(row);
  return rows;
}

// ตรวจข้อมูลก่อนเปลี่ยนชุดข้อมูลที่แสดง
export function loadWells(text) {
  const rows = parseCSV(text);
  if (rows.length < 2) throw new Error('The CSV needs a header and at least one well.');
  if (rows.length > 10001) throw new Error('Use a CSV with no more than 10,000 wells.');
  const headers = rows.shift().map(v => v.trim().toLowerCase());
  if (headers.some(v => !v) || new Set(headers).size !== headers.length) throw new Error('CSV headers must be nonempty and unique.');
  for (const name of ['id', 'latitude', 'longitude']) if (!headers.includes(name)) throw new Error(`Missing required column: ${name}. Download the CSV template for an example.`);
  const ids = new Set();
  return rows.map((values, i) => {
    const line = i + 2;
    if (values.length !== headers.length) throw new Error(`Record ${line}: the number of values does not match the header.`);
    const record = Object.fromEntries(headers.map((h, j) => [h, values[j].trim()]));
    if (!record.id) throw new Error(`Record ${line}: id is required.`);
    if (ids.has(record.id)) throw new Error(`Record ${line}: duplicate well ID "${record.id}".`);
    ids.add(record.id);
    const latitude = Number(record.latitude), longitude = Number(record.longitude);
    if (!record.latitude || !record.longitude || !Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) throw new Error(`Record ${line}: provide valid latitude (−90 to 90) and longitude (−180 to 180) in decimal degrees.`);
    const status = (record.status || 'unknown').toLowerCase();
    if (!Object.hasOwn(STATUS, status)) throw new Error(`Record ${line}: status must be red, amber, green, or unknown. Leave it blank for unclassified.`);
    const depth = record.depth_m ? Number(record.depth_m) : null;
    if (depth !== null && (!Number.isFinite(depth) || depth < 0)) throw new Error(`Record ${line}: depth_m must be a nonnegative number or blank.`);
    if (record.last_sampled && (!/^\d{4}-\d{2}-\d{2}$/.test(record.last_sampled) || !Number.isFinite(Date.parse(record.last_sampled)) || new Date(record.last_sampled).toISOString().slice(0, 10) !== record.last_sampled)) throw new Error(`Record ${line}: last_sampled must be a real date in YYYY-MM-DD format or blank.`);
    return { id: record.id, name: record.name || record.id, latitude, longitude, status, district: record.district || 'Not provided', depth_m: depth, last_sampled: record.last_sampled || '' };
  });
}

export function filterWells(wells, search = '', status = 'all') {
  const query = search.trim().toLowerCase();
  return wells.filter(w => (status === 'all' || w.status === status) && (!query || [w.id, w.name, w.district].some(v => v.toLowerCase().includes(query))));
}

// ป้องกันข้อความถูกใช้เป็นสูตรเมื่อเปิดในตารางคำนวณ
export function toCSV(wells) {
  const cell = value => {
    let text = value === null || value === undefined ? '' : String(value);
    if (typeof value === 'string' && /^[\s]*[=+\-@]/.test(text)) text = "'" + text;
    return /[",\r\n]/.test(text) ? '"' + text.replaceAll('"', '""') + '"' : text;
  };
  return [COLUMNS.join(','), ...wells.map(w => COLUMNS.map(k => cell(w[k])).join(','))].join('\r\n');
}

// ข้อมูลตัวอย่างสมมติ ไม่ใช่ผลตรวจจริง
const demoNames = ['Riverbend Station', 'Orchard Community', 'Northfield Well', 'Canal House', 'East Garden', 'Lakeside School', 'Greenway Farm', 'Meadow Point', 'Suan Luang Station', 'Riverside Clinic', 'Village Square', 'South Orchard', 'Bang Khen Station', 'Market Garden', 'Temple Road', 'Pracha Community', 'Lotus Field', 'Westfield Station', 'Canal View', 'Community Center', 'Palm Grove', 'Garden Lane', 'Northern Fields', 'Waterfront Station'];
const coordinates = [[13.7285,100.514],[13.7345,100.508],[13.7308,100.522],[13.7238,100.522],[13.727,100.528],[13.72,100.524],[13.7202,100.504],[13.724,100.51],[13.735,100.529],[13.7225,100.518],[13.7315,100.511],[13.717,100.515],[13.7335,100.502],[13.727,100.519],[13.721,100.511],[13.728,100.504],[13.7255,100.499],[13.719,100.508],[13.734,100.517],[13.7165,100.52],[13.738,100.521],[13.728,100.51],[13.7385,100.512],[13.7235,100.503]];
const statuses = ['red','green','amber','red','green','green','amber','unknown','red','green','green','amber','red','green','unknown','green','amber','red','green','green','amber','unknown','green','red'];
export const DEMO_WELLS = demoNames.map((name, i) => ({ id: `SW-${String(i + 1).padStart(3, '0')}`, name, latitude: coordinates[i][0], longitude: coordinates[i][1], status: statuses[i], district: ['North district','Central district','East district','South district'][i % 4], depth_m: 18 + (i * 7) % 53, last_sampled: `2026-11-${String(10 + i % 18).padStart(2, '0')}` }));

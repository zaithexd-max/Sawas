import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCSV, loadWells, filterWells, toCSV, DEMO_WELLS } from '../dist/data.js';

test('handles Excel BOM, CRLF, quoted commas, escaped quotes, and multiline names', () => {
  const wells=loadWells('\uFEFFid,name,latitude,longitude,status\r\nW1,"Canal, \"\"East\"\"\nStation",13,100,red\r\n');
  assert.equal(wells[0].name,'Canal, "East"\nStation');assert.equal(wells[0].status,'red');
});
test('blank status is unclassified and blank depth stays missing',()=>{
  const [well]=loadWells('id,latitude,longitude,depth_m\nA,0,0,');assert.equal(well.status,'unknown');assert.equal(well.depth_m,null);assert.equal(well.latitude,0);
});
test('rejects missing, nonfinite, or out-of-range coordinates',()=>{
  for(const row of ['A,,100','A,91,100','A,13,-181','A,Infinity,100','A,13,no'])assert.throws(()=>loadWells('id,latitude,longitude\n'+row),/Record 2/);
});
test('rejects duplicate well IDs and ambiguous headers',()=>{
  assert.throws(()=>loadWells('id,latitude,longitude\nA,13,100\nA,14,101'),/duplicate well ID/);
  assert.throws(()=>loadWells('id,ID,latitude,longitude\nA,B,13,100'),/unique/);
});
test('rejects empty files, missing headers, malformed quoting and mismatched columns',()=>{
  for(const input of ['','id,latitude,longitude','name,lat,lon\nA,13,100','id,latitude,longitude\nA,13','id,name,latitude,longitude\nA,"Unclosed,13,100'])assert.throws(()=>loadWells(input));
  assert.throws(()=>parseCSV('"a"b'),/Unexpected text/);
});
test('does not invent a status from unfamiliar labels or measurements',()=>{
  assert.throws(()=>loadWells('id,latitude,longitude,status\nA,13,100,safe'),/status must/);
  assert.equal(loadWells('id,latitude,longitude,nitrate_mg_l\nA,13,100,900')[0].status,'unknown');
});
test('validates optional calendar dates and depths',()=>{
  assert.throws(()=>loadWells('id,latitude,longitude,last_sampled\nA,13,100,2025-02-29'),/real date/);
  assert.throws(()=>loadWells('id,latitude,longitude,depth_m\nA,13,100,-1'),/nonnegative/);
  assert.equal(loadWells('id,latitude,longitude,last_sampled\nA,13,100,2024-02-29')[0].last_sampled,'2024-02-29');
});
test('preserves HTML as inert text and shields spreadsheet formulas in exports',()=>{
  const [well]=loadWells('id,name,latitude,longitude\nA,<img src=x onerror=alert(1)>,13,100');assert.match(well.name,/<img/);
  const csv=toCSV([{...well,name:'=HYPERLINK("bad")'}]);assert.match(csv,/'=HYPERLINK/);
});
test('combines search and status without changing the original dataset',()=>{
  const found=filterWells(DEMO_WELLS,'river','red');assert.equal(found.length,1);assert.equal(found[0].id,'SW-001');assert.equal(DEMO_WELLS.length,24);
});
test('export round trip preserves records and missing values',()=>{
  assert.deepEqual(loadWells(toCSV(DEMO_WELLS)),DEMO_WELLS);
});

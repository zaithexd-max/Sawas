# Sawas Map Manual QA Checklist (2D & 3D)

Short manual test checklist for the English well-monitoring map (2D and 3D views). Run against the local HTTP server (for example `http://127.0.0.1:4173` via `npm start`, not `file://`) using fictional sample data or fixtures from `tests/fixtures/`.

> **Status note:** All manual checks below are marked **Untested** for the 2D/3D map workflow. (Earlier automated checks in `docs/GEMINI_STATUS.md` covered only the prior 2D Leaflet build.) Source colors represent supplied CSV labels only and do not confirm water safety.

---

## 1. Switching Between 2D and 3D
- **Status:** Untested
- **Steps:**
  1. Open the `Overview` view and note the current center, zoom level, active status filter, and visible well count.
  2. Switch from `2D` to `3D`, wait for tiles/terrain to settle, then switch back from `3D` to `2D`.
  3. Repeat once while filtered to `Red` wells only and once with a well popup/detail open.
- **Expected result:**
  - The map switches cleanly between 2D and 3D with zero console errors or blank canvas.
  - Camera location, active filter (`Red` / `All`), marker counts, and loaded CSV dataset stay synchronized across the switch.
  - The active mode button clearly reflects state (for example via `aria-pressed` and visual styling).

## 2. Rotating and Zooming the Map
- **Status:** Untested
- **Steps:**
  1. In 3D mode (and 2D if rotation is supported), rotate the map bearing (right-drag or Ctrl-drag on desktop) and adjust pitch/tilt.
  2. Zoom in and out using `+` / `−` map buttons, mouse wheel/trackpad, and click the `Fit all wells` / reset-view button.
  3. Reset bearing/north orientation (compass control if present) and switch back to 2D.
- **Expected result:**
  - Pan, zoom, pitch, and rotation feel smooth without jitter, clipped markers, or detached popups.
  - Markers stay anchored to their coordinates at all zoom levels and tilt angles.
  - `Fit all wells` frames all currently filtered wells cleanly, and returning to 2D resets tilt/bearing sensibly.

## 3. Selecting Markers
- **Status:** Untested
- **Steps:**
  1. Click a `Red`, `Amber`, `Green`, and `Unclassified` marker in both 2D and 3D views.
  2. From the marker popup/tooltip, open `View well details`, inspect all fields, and click `Show on map`.
  3. Select a well row from the table and confirm it opens details and centers on the map when requested.
- **Expected result:**
  - Clicking a marker opens the right well's popup with escaped plain-text name, ID, district, and source status badge (icon/label + color).
  - `View well details` shows matching depth, coordinates, `last_sampled`, source filename, and the non-prediction disclaimer.
  - `Show on map` highlights/opens that well's popup without dropping an active filter if the well already matches it.

## 4. Wells at Identical Coordinates
- **Status:** Untested
- **Steps:**
  1. Import a fictional CSV containing 2–3 unique well IDs sharing the exact same `latitude` and `longitude`, including at least one `red` and one `green` well.
  2. Inspect that coordinate in both 2D and 3D views, click the location, and zoom in to maximum zoom.
  3. Filter to `Red` only, then back to `All wells`.
- **Expected result:**
  - All wells at the shared coordinate remain discoverable and selectable (via spiderfy/offset/cluster chooser or synced inventory list)—no well is permanently hidden behind another marker.
  - When stacked or clustered, any `red` well at that spot stays visually prioritized (never hidden beneath a green marker).
  - Table count and map location count both reflect all distinct well records.

## 5. Red-Only Filtering
- **Status:** Untested
- **Steps:**
  1. Click the `Red` filter tab above the map (and test switching via the table status dropdown and `View all red wells`).
  2. Switch between 2D and 3D while `Red` is active.
  3. Combine `Red` with a search query that matches `0` wells, then click `Clear filters`.
  4. Test with a CSV that has `0` red wells (for example, all `green` or blank statuses).
- **Expected result:**
  - Only `red` wells appear on the 2D/3D map and in the inventory table; counts and `aria-pressed` states stay synchronized.
  - Blank/`unknown` wells are not silently counted as `green` or `red`.
  - Zero-match states show a clear English empty message and working `Clear filters` action without breaking the map.

## 6. CSV Import and Export
- **Status:** Untested
- **Steps:**
  1. Import `tests/fixtures/valid-wells.csv`, `missing-status.csv`, `quoted-commas.csv`, and `html-names.csv` one by one and confirm markers/table update in both 2D and 3D.
  2. Attempt to import `invalid-coordinates.csv`, `duplicate-ids.csv`, `empty.csv`, and `header-only.csv`.
  3. Filter to `Red` wells and click `Export CSV`; then open `Reports` and click `Download red wells` and `Download all wells`; open `Data guide` and click `Download CSV template`.
- **Expected result:**
  - Valid fixtures load cleanly; `depth_m = 0` renders as `0 m` while blank depth renders as `Not provided`; HTML strings in `html-names.csv` render strictly as inert plain text in table, popups, and details.
  - Invalid fixtures display clear row/reason errors in English and preserve the previously loaded wells and map state untouched.
  - Exported CSVs download with valid UTF-8 quoting, formula prefixes neutralized, and row sets matching the chosen export action.

## 7. Keyboard Navigation
- **Status:** Untested
- **Steps:**
  1. Starting at the top of the page, press `Tab` to reach `Skip to content` and press `Enter` (repeat while on `Reports` or `Data guide`).
  2. Use only `Tab`, `Shift+Tab`, `Enter`, `Space`, and `Escape` to switch views, toggle 2D/3D, toggle the `Red` filter, open/close `Import CSV`, paginate the table, and open/close a well's detail dialog.
  3. Check map zoom/reset controls and verify every well can still be inspected via keyboard in the table even if the map canvas is skipped.
- **Expected result:**
  - Every interactive control has a visible focus outline and logical tab order; no keyboard trap occurs inside the map or dialogs.
  - `Skip to content` moves focus to `#main` without kicking the user off `Reports` or `Data guide`.
  - Pressing `Escape` closes open dialogs and returns focus to the triggering control.

## 8. Mobile Touch Controls
- **Status:** Untested
- **Steps:**
  1. Open the app on a real mobile device or mobile emulator at `360px` and `390px` portrait widths.
  2. Scroll the page past the map with one finger, then pinch-zoom, pan, and (in 3D) two-finger rotate/tilt the map.
  3. Tap `Overview`, `Well inventory`, `Reports`, `Data guide`, `2D`/`3D`, `Red` filter, map markers, priority items, table pagination, and `Import CSV`.
- **Expected result:**
  - Zero unintended horizontal page scroll (`scrollWidth <= innerWidth`) across all views.
  - One-finger page scrolling does not get trapped inside the map; touch gestures work reliably without controls overlapping OpenStreetMap/map attribution.
  - All primary buttons, nav tabs, and pagination controls are comfortable tap targets (`>= 44px` where applicable), and native mobile file selection works for CSV upload.

## 9. Browsers Without WebGL
- **Status:** Untested
- **Steps:**
  1. Launch a browser with WebGL disabled (for example Chrome launched with `--disable-webgl --disable-webgl2` or Firefox with `webgl.disabled = true`).
  2. Open the site, observe initial load, and try clicking the `3D` mode control (if shown).
  3. Test 2D map viewing, marker selection, `Red` filtering, CSV import/export, and the inventory table.
- **Expected result:**
  - The app does not crash or show a blank screen when WebGL is unavailable.
  - It gracefully falls back to 2D (or clearly disables 3D with a plain-English explanation that WebGL is required for 3D view).
  - All core workflows—2D map (or table fallback), `Red` filtering, details, CSV import, and CSV export—continue to work without errors.

---

## Summary Table

| # | Check | Result | Notes |
| --- | --- | --- | --- |
| 1 | Switching between 2D and 3D | Untested | |
| 2 | Rotating and zooming the map | Untested | |
| 3 | Selecting markers | Untested | |
| 4 | Wells at identical coordinates | Untested | |
| 5 | Red-only filtering | Untested | |
| 6 | CSV import and export | Untested | |
| 7 | Keyboard navigation | Untested | |
| 8 | Mobile touch controls | Untested | |
| 9 | Browsers without WebGL | Untested | |

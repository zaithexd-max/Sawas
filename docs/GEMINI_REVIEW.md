# Well-Monitoring Website: CSV Format Proposal & Review Checklist

Status: Proposal for owner review and Codex alignment  
Scope: English well-monitoring website (initial release, before AI models are added)  
Branch: `antigravity/work`  
Owner of this document: Antigravity (Gemini)

This document proposes a starter CSV upload format, a structured review checklist for the initial English well-monitoring website, and open questions on missing data and risk rules that should be confirmed before locking down behavior. It intentionally avoids selecting a specific web framework, map library, or AI stack.

---

## 1. Proposed CSV Upload Format (v1)

### 1.1 File and Encoding Rules

- **Format:** Standard RFC 4180 CSV (comma-separated `,`, double-quote `"` escaping for values containing commas, quotes, or line breaks).
- **Encoding:** UTF-8 (parser should gracefully strip a leading UTF-8 BOM produced by Excel).
- **Line endings:** Accept both CRLF (`\r\n`) and LF (`\n`).
- **Headers:** First row must be column headers. Canonical names use lowercase `snake_case`. Parsers should trim surrounding whitespace and match canonical headers case-insensitively.
- **Units:** Encode units directly in column names (for example `_m`, `_mg_l`, `_c`) so uploaded readings and future AI training datasets never mix units silently.
- **Missing values:** Leave empty (for example `,,`) for unknown or unmeasured values. Never substitute `0` for missing data.

### 1.2 Proposed Columns

A flat one-row-per-reading structure keeps v1 uploads simple for spreadsheet users while preserving clean time-series keys (`well_id` + `recorded_at`) for future AI models.

#### Required Columns (v1 Core)

| Column | Type | Required | Rules / Format | Purpose |
| --- | --- | --- | --- | --- |
| `well_id` | string | Yes | Non-empty, trimmed, stable unique ID per well (e.g., `W-001`) | Joins readings over time; unique key for map and future AI features |
| `well_name` | string | Yes | Non-empty human-readable English label (e.g., `North Valley Well 1`) | Displayed in map popups, lists, and accessible labels |
| `latitude` | number | Yes* | WGS84 decimal degrees, `-90` to `90` | Places well on the map (*see Open Question 1 for missing coordinates) |
| `longitude` | number | Yes* | WGS84 decimal degrees, `-180` to `180` | Places well on the map (*see Open Question 1 for missing coordinates) |
| `recorded_at` | string | Yes | ISO 8601 UTC timestamp (`YYYY-MM-DDTHH:MM:SSZ`) or date (`YYYY-MM-DD`) | Identifies latest reading and enables future time-series modeling |

#### Optional Domain & Status Columns (Confirm Subset with Owner)

All monitoring columns below are nullable so sites measuring only a subset of parameters can still upload cleanly.

| Column | Type | Example | Notes |
| --- | --- | --- | --- |
| `status` | enum string | `normal`, `warning`, `red`, `unknown` | Optional pre-assigned risk/status label; see Open Question 10 on rule precedence |
| `region` | string | `Northern Basin` | Optional area/zone label for grouping and future filtering |
| `pump_status` | enum string | `active`, `idle`, `offline`, `maintenance` | Operational state of well equipment |
| `water_level_m` | number | `18.4` | Confirm sign convention (depth below ground vs. elevation above sea level) |
| `flow_rate_lpm` | number | `42.5` | Flow / yield in liters per minute (`>= 0`) |
| `ph` | number | `7.1` | Valid physical range `0` to `14` |
| `turbidity_ntu` | number | `1.8` | Nephelometric Turbidity Units (`>= 0`) |
| `tds_mg_l` | number | `320` | Total Dissolved Solids in mg/L (`>= 0`) |
| `temperature_c` | number | `19.5` | Water temperature in degrees Celsius |
| `nitrate_mg_l` | number | `8.2` | Optional chemical safety indicator (`>= 0`) |
| `notes` | string | `"Pump vibration noted"` | Free-text field note; plain text only (never render as raw HTML) |

### 1.3 Illustrative Example CSV (Synthetic Sample Data)

```csv
well_id,well_name,latitude,longitude,recorded_at,status,region,pump_status,water_level_m,flow_rate_lpm,ph,turbidity_ntu,tds_mg_l,temperature_c,notes
W-001,North Valley Well 1,34.0522,-118.2437,2026-12-19T08:00:00Z,normal,North Basin,active,14.2,48.0,7.2,1.1,290,18.4,"Routine check normal"
W-002,East Ridge Well 2,34.0615,-118.2210,2026-12-19T08:15:00Z,warning,East Basin,active,26.8,21.5,6.4,4.8,610,19.1,"Drawdown increasing"
W-003,South Creek Well 3,34.0410,-118.2580,2026-12-19T08:30:00Z,red,South Basin,offline,39.5,0.0,5.2,12.4,1350,20.3,"High turbidity and pump offline"
W-004,West Meadow Well 4,34.0550,-118.2705,2026-12-19T08:45:00Z,unknown,West Basin,active,,35.0,7.0,,,18.9,"Water level and turbidity sensors pending"
```

### 1.4 Validation & Future AI-Readiness Rules

- **Hard errors (block row or file per Open Question 1):**
  - Unreadable file, non-CSV binary content, or missing required header columns.
  - Duplicate canonical column headers.
  - Non-numeric values in numeric columns (unless recognized as explicit missing tokens; see Open Question 2).
  - Out-of-bounds coordinates (`latitude < -90` or `> 90`, `longitude < -180` or `> 180`) or physically impossible values (for example `ph < 0` or `ph > 14`, negative `turbidity_ntu`, negative `flow_rate_lpm`).
  - Unparseable `recorded_at` timestamps.
- **Warnings (surface clearly to the user without silently dropping data):**
  - Unknown extra columns (ignore safely and list ignored column names in upload summary).
  - Suspicious `(0, 0)` coordinates ("Null Island").
  - Duplicate `(well_id, recorded_at)` rows.
  - Blank cells in monitoring columns.
- **Security & hygiene:**
  - Never interpret uploaded text as HTML/Markdown without escaping (prevents XSS in `well_name` and `notes`).
  - If the app ever exports filtered CSVs back out, neutralize spreadsheet formula prefixes (`=`, `+`, `-`, `@`) in text fields.
  - Keep personally identifiable information (private owner names, phone numbers, home addresses) out of tracked sample CSVs.
- **AI-readiness (without implementing models now):**
  - Keep raw uploaded numeric fields unmodified and store any computed status/risk label separately as derived metadata.
  - Preserve `well_id` and full ISO 8601 `recorded_at` timestamps so historical series can be joined cleanly when AI models are introduced later.
  - Keep missingness explicit (`null`) rather than imputing `0` or averages during ingestion.

---

## 2. Review Checklist for the Well-Monitoring Website

Use this checklist when reviewing Codex's implementation PR(s). Record what was verified, environment/viewport tested, and any remaining limitations.

### 2.1 CSV Uploads & Data Ingestion

- [ ] **Discoverable upload flow:** English instructions clearly explain the expected CSV format and provide either a downloadable template CSV or an inline column reference.
- [ ] **Standard file input:** Works via both click-to-browse (`accept=".csv,text/csv"`) and drag-and-drop (where supported).
- [ ] **Encoding & CSV parsing edge cases:** Correctly handles UTF-8 BOM, CRLF/LF line endings, quoted fields containing commas/quotes/newlines, and trailing blank lines.
- [ ] **Actionable error reporting:** Validation errors name the exact row number(s), column name(s), and reason in plain English—never silent failures or raw stack traces.
- [ ] **Empty and malformed inputs:** Gracefully handles empty files, header-only files, wrong file types (e.g., `.xlsx` or `.png`), and corrupted text without crashing the page.
- [ ] **Missing vs. zero distinction:** Empty numeric cells render as "No data" / `—` and are not coerced to `0`.
- [ ] **Multi-reading & re-upload clarity:** Upload summary reports total rows read, unique wells loaded, warnings/skipped rows, and makes clear whether a new upload replaces or merges with prior data.
- [ ] **Reset & retry:** User can easily replace an uploaded file, clear loaded data, or recover immediately after a validation error.
- [ ] **Safe rendering:** Special characters or `<script>` strings in `well_name` or `notes` are rendered strictly as escaped text.

### 2.2 Well Map

- [ ] **Coordinate accuracy:** Markers plot at `(latitude, longitude)` without lat/lon inversion; verified against known test points.
- [ ] **Invalid/missing coordinate handling:** Wells missing valid coordinates do not crash the map; the UI explicitly reports how many wells are unmapped and still exposes them in a table/list (especially if they are red).
- [ ] **Multiple readings per well:** If a CSV contains multiple timestamps for one `well_id`, the map clearly documents and displays the intended reading (typically latest `recorded_at`) with its timestamp.
- [ ] **Visual hierarchy & clustering:** Overlapping or dense markers remain selectable (clustering or jitter/spiderfy). Any cluster containing one or more **red** wells visibly indicates red/critical priority so red wells are never hidden inside a neutral/green cluster.
- [ ] **Viewport & bounds:** Map auto-fits uploaded wells sensibly (including single-well and empty-dataset cases) and provides zoom and "Reset view" controls.
- [ ] **Legend & detail panel:** A visible legend explains every marker status. Selecting a well opens clear English details: well name, ID, status, timestamp, key metrics, missing-value indicators, and the reason for its status.
- [ ] **Tile/network resilience:** If external map tiles fail or load slowly, the UI degrades gracefully without blocking the table, upload tool, or filtering controls.

### 2.3 Red-Well Filtering

- [ ] **Prominent control:** A clear, one-step control exists to filter to **Red wells** (e.g., "Red wells only" toggle or status filter with direct Red selection).
- [ ] **Live counts:** Displays accurate counts (for example, `Showing 3 red wells of 42 total`) that update immediately on upload and filter changes.
- [ ] **Cross-view synchronization:** Toggling the Red-well filter updates the map markers, well list/table, and summary indicators consistently.
- [ ] **Selection consistency:** If the currently selected well is excluded when the Red-well filter is turned on, its detail panel closes or updates cleanly rather than displaying stale details.
- [ ] **Zero-result state:** When no red wells exist in the dataset (or match combined filters), the UI shows a clear, helpful English message (e.g., "No red wells found") with a one-click reset action.
- [ ] **Filter composition:** If combined with search, region, or pump-status filters, active filters are visible and can be cleared individually or via a single "Reset filters" control.
- [ ] **Status explainability:** Each red well clearly shows *why* it is flagged red (rule triggered or imported `status=red`), and wells with missing/unknown data are handled consistently with the confirmed policy.

### 2.4 Accessibility (WCAG 2.1 AA Baseline)

- [ ] **Not color alone:** Red, warning, normal, and unknown statuses are distinguishable without color—using distinct icons/shapes/patterns **and** explicit English text labels (`Red`, `Warning`, `Normal`, `Unknown`).
- [ ] **Color contrast:** Text meets >= 4.5:1 contrast; large text, status badges, focus indicators, and map markers/borders meet >= 3:1 contrast against both page surfaces and map backgrounds.
- [ ] **Full keyboard navigation:** Upload button, Red-well filter, search/other filters, well list items, map zoom/reset controls, and detail panel close buttons are all reachable and operable via keyboard (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`) with clearly visible focus outlines.
- [ ] **Accessible map alternative:** Because interactive map canvases are difficult for keyboard and screen-reader users, all wells (including red wells and their details) are fully inspectable via a synced, semantic list or table.
- [ ] **Semantic HTML & ARIA:** Proper landmarks (`<header>`, `<main>`), single `<h1>` with logical heading order, `<label>` associated with every form control, `aria-pressed` or native checkbox/radio semantics on the Red-well filter, and `<th scope>` in data tables.
- [ ] **Live announcements:** Screen-reader live regions (`aria-live="polite"` for filter/upload summaries, `aria-live="assertive"` or `role="alert"` for upload errors) announce state changes cleanly.
- [ ] **Zoom, language & motion:** `<html lang="en">` is set; UI remains usable at 200% browser zoom without clipped text or overlapping controls; animations honor `prefers-reduced-motion`.

### 2.5 Mobile Layouts

- [ ] **No horizontal overflow:** Checked at small mobile widths (e.g., `360px` and `390px` portrait) with no unintended horizontal page scrolling.
- [ ] **Touch-friendly targets:** Interactive controls (upload button, Red-well filter, map controls, well rows, close buttons) are at least `44x44` CSS px with adequate spacing to avoid accidental taps.
- [ ] **Usable map + list layout:** Map and well list/details adapt cleanly to narrow screens (e.g., stacked layout, Map/List view switch, or collapsible bottom sheet) without crowding controls on top of the map.
- [ ] **No scroll trapping:** Users can scroll past the map easily on touch devices without getting stuck zooming/panning the map unintentionally.
- [ ] **Readable tabular data:** Well tables transform into stacked cards or sit inside a clearly indicated horizontal scroll container rather than squeezing columns into unreadable widths.
- [ ] **Mobile upload ergonomics:** File upload works reliably via native mobile file picker (does not rely exclusively on drag-and-drop), and validation error messages wrap cleanly on small screens.
- [ ] **Safe positioning:** Sticky headers, map attribution, zoom controls, and bottom sheets do not cover each other or hide the Red-well filter.

---

## 3. Open Questions: Missing Data & Risk Rules

The following product and domain questions are not yet defined in the repository (`docs/PROJECT_BRIEF.md` is still awaiting owner decisions). Codex and the owner should confirm these before finalizing validation and risk logic.

### 3.1 Missing Data Rules

1. **Missing required fields (`well_id`, `latitude`, `longitude`, `recorded_at`):**
   - Should a CSV with any invalid/missing required value be **rejected as a whole**, or should valid rows load while invalid rows are skipped and listed in a downloadable/viewable error report?
   - For wells missing only `latitude`/`longitude`, should they still appear in the well table/list as "Unmapped" so critical alerts are never dropped? *(Suggested default: allow partial load with an explicit skipped/unmapped warning summary.)*
2. **Missing measurement tokens & below-detection values:**
   - Which strings should be treated as missing data besides blank cells (e.g., `NA`, `N/A`, `null`, `-`)?
   - How should laboratory below-detection strings like `<0.01` be parsed? *(Suggested default: reject or parse explicitly only if a rule is defined; never silently turn into `0`.)*
3. **Impact of missing metrics on status:**
   - If a well has valid coordinates and timestamp, but all or some monitoring measurements are empty, should its status be `Unknown / Incomplete` rather than `Normal`?
   - Are there specific critical sensors whose absence alone should escalate a well to `Warning` or `Red`?
4. **Stale / outdated readings:**
   - If a well's `recorded_at` timestamp is older than a threshold (for example 7, 30, or 90 days), should it be flagged as `Stale` (or `Red`)? What timezone should be assumed if `recorded_at` omits an offset (UTC vs. site local time)?
5. **Multiple rows per `well_id` in one CSV:**
   - Does a single upload represent one current snapshot per well, or historical multi-date readings?
   - If multiple rows share a `well_id`, should the map display the **latest `recorded_at`**, or the **most severe status** within the uploaded range? What if two rows have identical `(well_id, recorded_at)`?
6. **Re-upload behavior:**
   - When a user uploads a second CSV during a session, should it **replace** the current dataset, or **merge/upsert** with previously loaded wells?
7. **Coordinate sanity checks:**
   - Should `(0, 0)` coordinates be rejected or flagged with a warning? Is there a known geographic bounding box (country/region) to warn against obvious coordinate typos, and will any users upload projected coordinates (e.g., UTM) instead of WGS84 decimal degrees?

### 3.2 Risk & Red-Well Classification Rules

8. **Exact definition of a "Red" well:**
   - Which specific parameters define a Red well (e.g., groundwater depth/drawdown, flow drop, pump offline, pH, turbidity, TDS, nitrate, bacterial contamination, structural damage)?
   - What exact numeric thresholds separate `Normal` (Green), `Warning` (Yellow/Amber), and `Red` (Critical)?
   - What is the sign convention for `water_level_m` (depth to water where *larger* numbers mean deeper/drier well, or water elevation where *smaller* numbers mean drier well)?
9. **Global vs. per-well thresholds:**
   - Are Red thresholds identical across all wells, or do they depend on each well's design depth, historical baseline, aquifer, or season? (If per-well, do we need optional columns such as `red_water_level_m` or a separate well-metadata CSV?)
10. **Imported `status` vs. rule-computed status:**
    - If a CSV includes a `status` column (`red`/`warning`/`normal`) *and* numeric readings that lead to a different computed status, which takes precedence? *(Suggested default: compute from confirmed numeric rules when present, fall back to imported `status`, and clearly flag any mismatch in the UI.)*
11. **Multi-metric aggregation:**
    - When a well has multiple monitored metrics, should overall status follow a **worst-case rule** (any single metric in Red makes the well Red), or a weighted/multi-metric rule? Does having multiple simultaneous `Warning` metrics escalate to `Red`?
12. **How "Red wells only" treats `Unknown` / `Stale` wells:**
    - Should the Red-well filter show **strictly confirmed Red wells**, or should there also be a companion option such as "Needs attention (Red + Unknown/Stale)" so monitoring teams don't overlook silent sensor failures?
13. **Future AI model integration:**
    - When AI risk/anomaly models are added later, should AI-flagged wells share the same Red status or display a separate indicator (for example, "Rule-flagged Red" vs. "AI Risk Alert") with model version and confidence/explanation?

### 3.3 Operational & Scope Questions

14. **Expected dataset scale & persistence:**
    - Approximately how many wells and rows should v1 handle smoothly (e.g., 50 wells vs. 10,000+ rows)?
    - Is v1 strictly client-side (browser session only, no backend database) or does uploaded data need persistence and multi-user sharing?
15. **Data privacy for a public repository:**
    - Because the `Sawas` repository is public, confirm that all committed sample CSVs, screenshots, and test fixtures use strictly synthetic coordinates and well names.

---

## 4. Collaboration & Next Steps

- **For the owner:** Confirm the open questions in Section 3 (especially Questions 1, 5, 8, 10, and 12) so Codex and reviewers share one exact specification.
- **For Codex (Builder):** Use Section 1 as the draft CSV contract while waiting on owner confirmation of thresholds, and keep Section 2 in mind during implementation.
- **For Reviewer (Antigravity or other assistant):** Once Codex opens a PR for the English well-monitoring website, run Section 2 item-by-item against the PR and record verified checks and remaining limitations in the PR review.

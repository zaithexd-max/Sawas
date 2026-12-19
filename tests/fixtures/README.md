# CSV Upload Test Fixtures

Fictional CSV test files for verifying uploads, parsing, map rendering, red-well filtering, and HTML escaping against the current draft well-monitoring CSV format.

## Draft Format Reference

These fixtures match the current draft columns in Codex's `website/dist/data.js`:

`id,name,latitude,longitude,status,district,depth_m,last_sampled`

- **Required columns:** `id`, `latitude`, `longitude`
- **Draft status labels:** `red`, `amber`, `green`, `unknown` (blank defaults to `unknown` / `Unclassified`)
- **Note:** All well IDs, names, districts, depths, dates, and coordinates in this folder are **fictional test data**. The `status` values reflect the draft source-label contract only and do **not** finalize contamination or risk classification rules (see `docs/GEMINI_REVIEW.md` for open questions).

## Fixture Summary

| File | Scenario | Draft Parser Outcome (`loadWells`) | Key UI / Safety Expectation |
| --- | --- | --- | --- |
| `valid-wells.csv` | Valid wells across all draft statuses | **Accepts** 5 wells | Plots 5 wells; Red filter shows `FX-001` (1 of 5); preserves `depth_m: 0` vs. blank (`null`) |
| `missing-status.csv` | Blank `status` values alongside a `red` well | **Accepts** 3 wells | Blank statuses normalize to `unknown` (`Unclassified`), not `green`; Red filter shows only `FX-103` |
| `invalid-coordinates.csv` | Out-of-range, non-numeric, and blank coordinates | **Rejects** on Record 3 (`FX-202`) | Shows clear coordinate error; preserves currently loaded wells; no corrupt markers |
| `duplicate-ids.csv` | Repeated `id` (`FX-301`) | **Rejects** on Record 4 (`FX-301`) | Shows duplicate-ID error; preserves currently loaded wells |
| `quoted-commas.csv` | Quoted fields with commas and escaped quotes (`""`) | **Accepts** 3 wells | Preserves commas and quotes in names/districts; search and CSV export stay intact |
| `empty.csv` | Truly empty (0-byte) file | **Rejects** (0 rows) | Shows clear empty-file error; preserves currently loaded wells |
| `header-only.csv` | Header row with no well rows | **Rejects** (1 row) | Shows clear no-wells error; preserves currently loaded wells |
| `html-names.csv` | Names and districts containing HTML/script strings | **Accepts** 3 wells | Renders all HTML/script text strictly as escaped plain text everywhere (zero execution) |

---

## Expected Results by File

### 1. `valid-wells.csv`
- **Contains:** 5 fictional wells covering `red` (`FX-001`), `amber` (`FX-002`), `green` (`FX-003`, `FX-005`), and `unknown` (`FX-004`). `FX-004` leaves `depth_m` and `last_sampled` blank; `FX-005` uses `depth_m = 0`.
- **Expected parser result:** Succeeds and returns 5 well objects.
  - `FX-004` has `depth_m: null` and `last_sampled: ""`.
  - `FX-005` has `depth_m: 0` (numeric zero preserved, not treated as blank/null).
- **Expected UI result:**
  - All 5 wells render on the map and in the well list/table.
  - Enabling the **Red** status filter narrows the map and list to `FX-001` only (`1` of `5`).
  - Status badges/markers remain distinguishable via both label/icon and color.

### 2. `missing-status.csv`
- **Contains:** 3 fictional wells—`FX-101` and `FX-102` have blank `status` cells; `FX-103` has `status = red`.
- **Expected parser result:** Succeeds and returns 3 well objects.
  - `FX-101` and `FX-102` normalize to `status: "unknown"` (`Unclassified` / `No status supplied`).
  - `FX-103` keeps `status: "red"`.
- **Expected UI result:**
  - Missing-status wells are displayed as `Unclassified` (not silently treated as `Green`).
  - Filtering by `Red` shows only `FX-103`; filtering by `Unclassified` (`unknown`) shows `FX-101` and `FX-102`.

### 3. `invalid-coordinates.csv`
- **Contains:** 1 valid row (`FX-201`) followed by 4 invalid coordinate edge cases:
  - Record 3 (`FX-202`): latitude `91.5000` (`> 90`)
  - Record 4 (`FX-203`): longitude `-181.2500` (`< -180`)
  - Record 5 (`FX-204`): non-numeric latitude `north`
  - Record 6 (`FX-205`): blank longitude
- **Expected parser result (current fail-fast draft):** Rejects the upload on the first invalid record with:
  `Record 3: provide valid latitude (−90 to 90) and longitude (−180 to 180) in decimal degrees.`
- **Expected UI result:**
  - Displays the validation error clearly in English without crashing.
  - Keeps any previously loaded wells intact (does not replace the view with a partial or broken dataset).
  - *Note:* If the parser is later updated to report all row errors together, Records 3, 4, 5, and 6 should all be reported.

### 4. `duplicate-ids.csv`
- **Contains:** 3 rows where `FX-301` appears on Record 2 and again on Record 4.
- **Expected parser result (current draft):** Rejects the upload on Record 4 with:
  `Record 4: duplicate well ID "FX-301".`
- **Expected UI result:**
  - Displays the duplicate-ID error clearly in English and keeps the previously loaded dataset intact.
  - *Note:* If multi-date time-series uploads are supported in a later phase for AI models, expected behavior for repeated well IDs will be updated accordingly.

### 5. `quoted-commas.csv`
- **Contains:** 3 valid rows using RFC 4180 double-quoted fields with commas in `name` and `district`, plus escaped inner double quotes (`""`) in `FX-402` (`"Orchard ""East"" Station, Plot 4"`).
- **Expected parser result:** Succeeds and returns 3 well objects without column-count errors.
  - `FX-401` name: `Riverbend, North Sector Well`, district: `North, Upper Basin`
  - `FX-402` name: `Orchard "East" Station, Plot 4`, district: `Central, Canal Side`
  - `FX-403` name: `Meadow, South, and Ridge Well`, district: `South, Lower Basin`
- **Expected UI result:**
  - All 3 wells plot accurately and show full uncorrupted names and districts.
  - Searching by substrings containing commas or quotes (e.g. `Upper Basin` or `"East"`) matches properly.
  - Re-exporting via `toCSV` re-quotes fields containing commas/quotes so the exported CSV round-trips cleanly.

### 6. `empty.csv`
- **Contains:** 0 bytes (empty file).
- **Expected parser result:** Rejects the upload with:
  `The CSV needs a header and at least one well.`
- **Expected UI result:**
  - Displays the error message cleanly in English, allows immediate retry with another file, and preserves any previously loaded wells.

### 7. `header-only.csv`
- **Contains:** Valid header row (`id,name,latitude,longitude,status,district,depth_m,last_sampled`) with zero data rows.
- **Expected parser result:** Rejects the upload with:
  `The CSV needs a header and at least one well.`
- **Expected UI result:**
  - Same graceful rejection behavior as `empty.csv`; does not clear existing wells into a broken empty state.

### 8. `html-names.csv`
- **Contains:** 3 valid rows whose `name` and `district` values include `<script>`, `<img onerror=...>`, `<b>`, `<a>`, and HTML entities (`&amp;`, `&lt;`, `&gt;`).
- **Expected parser result:** Succeeds and returns 3 well objects with the raw text strings preserved verbatim.
- **Expected UI result (security check):**
  - No JavaScript alert or script executes; no external image or link loads/activates.
  - In the well list/table, map popups/tooltips, detail panel, search results, and accessible labels, strings such as `<script>alert('xss')</script> Test Well` and `<b>Bold &amp; Escaped</b> "Well"` render literally as plain text (not bolded HTML and not clickable `<a>` links).

# Sawas Website Status & Independent Review Record (Antigravity / Gemini)

Branch: `antigravity/work`  
Workspace: `C:\Users\User\Projects\Sawas-Antigravity`  
Scope: English well-monitoring website (initial release; AI models deferred; no invented contamination thresholds)

---

## 1. Completed Work

1. **Branch sync & preservation:** Checked Git status, preserved existing `antigravity/work` commits (`22c07cf` `docs/GEMINI_REVIEW.md`, `b9f4b24` `tests/fixtures/`) and the existing working-tree state of `tests/fixtures/empty.csv`, fetched `origin`, and merged `origin/codex/work` cleanly with zero conflicts.
2. **Independent source, accessibility, and visual review:** Reviewed `AGENTS.md`, `website/README.md`, `website/dist/index.html`, `website/dist/app.js`, `website/dist/data.js`, `website/dist/style.css`, `website/server.mjs`, `website/tests/data.test.mjs`, and Codex's desktop/mobile screenshots.
3. **Confirmed defects fixed:**
   - **Mobile navigation (`website/dist/index.html`, `website/dist/style.css`):** `Data guide` was hidden on viewports `<= 760px` because the second sidebar `<nav>` used `display: none`. Grouped the nav lists cleanly so `Overview`, `Well inventory`, `Reports`, and `Data guide` are all visible and clickable on mobile (`360px` and `390px`) without horizontal overflow.
   - **Map filter parity (`website/dist/index.html`):** Added an `Unclassified` (`unknown`) button to `.map-tabs` so the map toolbar matches the table status dropdown and map legend.
   - **Toast click-blocking & sidebar scrolling (`website/dist/style.css`, `website/dist/app.js`):** Made `.toast` non-interactive (`pointer-events: none`) and immediately hidden when empty so notifications never block clicks on the bottom-right pagination controls; added `overflow-y: auto` on `.sidebar` for shorter screens.
   - **Mobile layout polish (`website/dist/index.html`, `website/dist/style.css`):** Stacked the "Worth a closer look" priority list into a single full-width column on mobile (`<= 760px`) instead of three cramped columns; added a space before `<br>` in `"dataset, ready"` so hiding `<br>` does not merge words; kept `.map-count` visible on mobile; positioned `.map-caption` at top-left on mobile away from Leaflet's OpenStreetMap attribution; increased mobile pagination and select touch targets to `44px`.
   - **Quoted CSV headers (`website/dist/app.js`):** Replaced naive `.split(',')` header parsing with `parseCSV(text)[0]` so quoted headers and leading blank lines no longer trigger false `"Extra columns were not imported"` notices.
   - **Preserve active filter on "Show on map" (`website/dist/app.js`):** Clicking **Show on map** in the detail dialog now preserves the active filter/search whenever the selected well is already in the filtered list (only resetting filters if needed to show a hidden well).
   - **Accessibility & keyboard navigation (`website/dist/index.html`, `website/dist/app.js`, `website/dist/style.css`):** Prevented activating `#main` via the skip link from resetting the active view back to `Overview`; added focus restoration on `<dialog>` close (`Escape` or Cancel/Close); kept `#toast` mounted in the DOM for reliable `aria-live="polite"` announcements; added `role="group"`, `role="region"`, and distinct `<nav aria-label>` labels; darkened muted text and amber marker symbols to improve WCAG 2.1 AA contrast.
   - **Direct `file://` open notice (`website/dist/index.html`):** Added a lightweight inline notice if `index.html` is opened directly via `file://` explaining that browsers block ES modules on `file://` URLs and instructing users to run `npm start` and open `http://127.0.0.1:4173`.
4. **Expanded automated tests (`website/tests/data.test.mjs`):** Added tests for quoted headers/leading blank lines and direct validation of all 8 fictional CSV fixtures in `tests/fixtures/`.
5. **Boundaries respected:** Preserved `website/.openai/hosting.json` untouched; did not invent contamination rules, claim source colors confirm water safety, or add AI models.

---

## 2. Verification & Test Results

All checks below were rerun after the final edits.

- **JavaScript syntax checks (`node --check`):** Passed with exit code `0` for `website/dist/app.js`, `website/dist/data.js`, and `website/server.mjs`.
- **Unit tests (`node --test website/tests/data.test.mjs`):** **12/12 passed** (`0` failed), covering BOM/CRLF/quoted CSV fields, missing status/depth, coordinate bounds, duplicate IDs/headers, malformed CSVs, unknown labels, calendar dates/depths, HTML/formula shielding, combined search/status filtering, export round-trip, quoted headers/leading blank lines, and all 8 fixtures in `tests/fixtures/`.
- **Headless Chrome E2E & responsive verification (Playwright against `website/server.mjs`):** **14/14 checks passed, 0 page errors**:
  - Initial 24 sample markers and summary counts.
  - Skip-link keyboard navigation (`Tab`/`Enter` to `#main`, verified not to kick user off `Reports` view) and `Escape` focus return on `#upload-dialog` and `#detail-dialog`.
  - Synchronized `Red` and `Unclassified` map/table filters, search empty state + reset, pagination (`Page 1 of 4` <-> `Page 2 of 4`), and filter preservation on **Show on map**.
  - Live CSV uploads of all 8 shared fixtures: `valid-wells.csv`, `missing-status.csv`, `quoted-commas.csv`, `html-names.csv` (inert text, zero injected DOM/script execution), plus atomic rejection preserving prior state for `invalid-coordinates.csv`, `duplicate-ids.csv`, `empty.csv`, and `header-only.csv`.
  - Quoted-header CSV upload confirmed not to trigger false extra-column notices.
  - CSV exports verified by downloaded filename and file content: filtered `sawas_wells.csv`, `red_wells.csv`, all-wells `sawas_wells.csv`, and `sawas_template.csv`.
  - Mobile viewports (`390x844` and `360x844`): zero horizontal page overflow (`scrollWidth <= innerWidth`), vertically stacked priority list (`> 240px` wide items), visible map count, clickable pagination and `Data guide` navigation, and visual inspection of fresh desktop and mobile screenshots.

---

## 3. Preview URL & Hosting Status

- **Verified local preview URL:** Verified locally via `website/server.mjs` (`http://127.0.0.1:4174` during automated Playwright verification; default `npm start` port is `http://127.0.0.1:4173`).
  - *Important:* Opening `website/dist/index.html` directly via `file://` blocks `<script type="module">` in browsers, which disables page switching and pagination. Always preview through `http://127.0.0.1:<port>` (or hosted HTTPS).
- **Public hosting status — BLOCKED (no live public URL verified):**
  - **ChatGPT Sites (`appgprj_6b2655d64d088191ae346a5fba5939b0`, expected `https://sawas-well-monitor-k27w8.zaithexd.chatgpt.site`):** `website/.openai/hosting.json` is preserved, but ChatGPT Sites deployment tools and credentials are only available in a Codex Sites plugin session—Antigravity does not have ChatGPT Sites tools and cannot authenticate or deploy there.
  - **GitHub Pages (`zaithexd-max/Sawas`):** Checked via `gh api repos/zaithexd-max/Sawas/pages` (`404 Not Found` — GitHub Pages is not enabled on this repository). No hosting service was enabled without owner approval.
  - **Other Antigravity hosting plugins:** None installed/connected in this environment.

---

## 4. Remaining Issues & Open Questions

- **Hosting deployment:** A live public URL requires either running the ChatGPT Sites publication workflow from a session with Sites plugin access, or owner approval to enable GitHub Pages (after PR merge to `main`).
- **Unresolved domain rules:** Missing-data policies and scientific contamination/risk thresholds remain open for the owner in `docs/GEMINI_REVIEW.md` and `docs/PROJECT_BRIEF.md`. Current colors represent source CSV labels only and do not verify water safety.
- **Deferred AI models:** No AI models, training pipelines, or backend storage are included in this website-first release.
- **Manual assistive-tech testing:** Automated keyboard/ARIA checks and visual screenshot reviews passed in headless Chrome; real physical mobile device and screen-reader (NVDA/VoiceOver) testing remains recommended before public launch.

# Sawas map verification

Codex ran the following checks with Playwright and local headless Chrome on Windows on 19 December 2026. The browser loaded the static site over loopback HTTP. These results complement [Gemini’s manual checklist](MAP_QA.md). Gemini did not perform these checks. For the redesigned navigation, use Map explorer for Overview, Inventory for Well inventory, and the question mark for Data guide.

| Area | Automated observations |
| --- | --- |
| 1. Mode changes | Switching between 2D and 3D updated the active button. A selected red well and the six filtered records persisted. |
| 2. Camera | Exercised right-drag, zoom buttons, compass, fit, expand, and layer toggles. Checked marker centers for obstruction on the sample map. |
| 3. Selection | Opened each status from markers in both modes and compared IDs and detail names. Checked Show on map and inventory access. |
| 4. Shared coordinates | Imported two records at one position. A red group allowed selection of the green record in both views. Red filtering exposed one marker. |
| 5. Filtering | Checked the sample red count, search with no matches, a file with no red wells, unclassified counts, and clearing filters. |
| 6. CSV | Used all eight fixtures. Rejected files preserved the previous dataset. Checked inert HTML, zero and missing depths, quoting, template, filtered, full and red downloads. |
| 7. Keyboard | Checked skip link, button activation, inventory pagination, dialog dismissal and focus return with keyboard events. |
| 8. Mobile | At 360 and 390 CSS pixels, checked view widths, one-finger scrolling, taps on mode buttons, filtering, marker details and the import dialog in Chrome emulation. Moved camera controls below the markers after detecting overlap. |
| 9. Fallback | Simulated unavailable WebGL contexts. Verified 2D selection, filters, CSV import, download and inventory. Separately blocked vector requests and observed the switch to Leaflet. |

The local browser scripts are outside this repository. The committed checks run with `npm test` and `npm run check` in `website/`. All 12 data tests and syntax checks passed.

## Still to verify manually

Check two-finger pinch and rotation on real devices, the native file picker, camera smoothness, and full keyboard navigation order. Test other browsers and devices separately. WebGL rendering depends on the device. Buildings depend on source coverage and zoom level.

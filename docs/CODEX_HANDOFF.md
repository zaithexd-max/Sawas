# Sawas website handoff

## User's current scope

Build the English well-monitoring website first. Add AI later. Do not train models, invent contamination thresholds, or treat source colors as laboratory conclusions. The owner wants Codex and Gemini in Antigravity to collaborate on separate worktrees.

## Locations and branches

- Application work: `C:/Users/User/Projects/Sawas-Codex`, branch `codex/work`.
- Gemini work: `C:/Users/User/Projects/Sawas-Antigravity`, branch `antigravity/work`.
- Main checkout: `C:/Users/User/Projects/Sawas`, branch `main`.
- GitHub repository: https://github.com/zaithexd-max/Sawas (public).

Keep each assistant in its assigned worktree. Commit/review/merge changes rather than copying whole checkouts or overwriting existing edits. Read `AGENTS.md` first.

## Implemented

`website/dist/` contains a buildless HTML/CSS/JavaScript dashboard with locally vendored Leaflet 1.9.4 (license included), OpenStreetMap tiles, 24 explicitly fictional sample wells, status cards, map filters, a searchable/paginated inventory, detail dialogs, CSV upload and export, red-well export, reports, and a data guide. Uploaded CSVs are processed only in the browser tab and clear on reload. Basemap tiles and optional Google Fonts require internet.

`website/dist/data.js` is the implemented DRAFT CSV contract. Required: `id`, `latitude`, `longitude`. Optional: `name`, `status` (`red`, `amber`, `green`, `unknown`), `district`, `depth_m`, `last_sampled` (`YYYY-MM-DD`). Blank status is unclassified. Duplicate IDs and invalid records reject the entire file while preserving the previous dataset. Extra fields are not imported. Imports replace existing records. The website documents these behaviors; the owner has not supplied real data or approved scientific classification rules.

`website/server.mjs` serves the static app at http://127.0.0.1:4173. No npm install is required to run it. AI models, backend persistence, Python pipeline, and ML artifacts are deferred.

## Verification already completed

- JavaScript syntax checks passed for `dist/app.js`, `dist/data.js`, and `server.mjs`.
- `node --test tests/data.test.mjs` passed all 10 tests: CSV quoting/BOM/newlines, missing values, coordinates, duplicate IDs/headers, malformed data, status handling, dates/depth, HTML/formula strings, filtering, and round-trip export.
- Headless Chrome browser checks passed: initial 24 markers, synchronized red filtering, search/empty state/reset, pagination, details/map selection, import using Gemini's valid fixture, rejection preserving the previous dataset, inert HTML display, export downloads, reports/data guide/template, and no page overflow at 390px and 360px.
- Desktop and mobile screenshots were captured. Desktop was visually inspected; mobile overflow was reproduced and fixed. Screenshots are outside the public repo in `C:/Users/User/.codex/tools/browser-qa/sawas-results/`.
- Local browser QA harness: `C:/Users/User/.codex/tools/browser-qa/sawas-qa.mjs`, using the externally installed Playwright package and local Chrome. Do not copy absolute machine paths into public application code.

## Available local tools

- Node: `C:/Users/User/.codex/tools/node/node-v26.15.1-win-x64/node.exe`
- npm: same directory, `npm.cmd`.
- Git: `C:/Users/User/.codex/tools/mingit/cmd/git.exe`
- GitHub CLI: `C:/Users/User/.codex/tools/github-cli/bin/gh.exe` (authenticated earlier as zaithexd-max).
- Antigravity chat command: `C:/Users/User/AppData/Local/Programs/Antigravity IDE/bin/antigravity-ide.cmd chat --reuse-window --mode agent <prompt>`. Commands have returned success, but delivery/model choice and task completion require confirmation from Gemini's files.

In PowerShell, prepend Node and Git directories to the process PATH when needed. Do not change system variables such as HOME.

## Gemini work

`antigravity/work` contains commit `22c07cf` (docs/GEMINI_REVIEW.md, a proposal/checklist) and `b9f4b24` (fictional CSV fixtures). These commits have NOT yet been merged into codex/work. Check the branch history for newer work before merging. `tests/fixtures/empty.csv` was last observed modified by Gemini; do not overwrite it.

Gemini was asked to finish fixtures, then independently review http://127.0.0.1:4173 and the Codex website source read-only. Expected outputs: `docs/GEMINI_WEBSITE_REVIEW.md` and `docs/GEMINI_STATUS.md`. Check whether these now exist. Distinguish executed browser checks from source-only review. Do not send overlapping tasks while Gemini is busy.

## Remaining work

1. Confirm Gemini's review completion; inspect findings and fix substantiated defects.
2. Merge completed Gemini documentation/fixture commits after checking file scope. Resolve differences between Gemini's proposed schema and the implemented draft by keeping website/template/parser consistent; do not invent scientific rules.
3. Rerun only relevant checks after changes and visually inspect final mobile screenshots. Add a concise final verification record; report unverified items honestly.
4. Finish README/project brief as needed. Source code has short Thai block comments inherited from the user's original request; the interface and documentation are English.
5. Publish the website through available hosting tools and provide its real URL. Publication has NOT happened yet.
6. Keep the GitHub branch updated and open a reviewable PR for the completed website. Do not claim a merge/deployment succeeded without verification.

## Sites registration (not deployed)

A private Site has been registered through ChatGPT Sites with ID `appgprj_6b2655d64d088191ae346a5fba5939b0`. Identity and static configuration are in `website/.openai/hosting.json`; preserve this identity. The expected URL is `https://sawas-well-monitor-k27w8.zaithexd.chatgpt.site` but it is NOT a verified live URL.

No Site source sync, package, save, or deployment has run. The short-lived registration credential was held only in Codex tool-session memory and was never written to files. A new agent needs to obtain fresh repository access through the Sites tools. Do not ask the user to paste tokens, inspect credential stores, or embed tokens in shell arguments/files. If Sites tools are unavailable, finish the local/GitHub deliverable and clearly report the hosting blocker.

Sites skill: `C:/Users/User/.codex/plugins/cache/openai-curated-remote/sites/1.1.7/skills/sites/SKILL.md`. Follow its supported source-helper and publication workflow. Node and Git are available at the paths above. Do not initialize a nested Git repository inside website; use a separate staging checkout for Sites publication so the GitHub worktree stays intact.

# Sawas website handoff

Keep the website in English and defer AI. The sample contains 24 fictional wells near Bangkok. Source statuses cannot establish water quality. Do not infer contamination thresholds.

## Review workflow

- Codex owns the website on `codex/work`. Gemini works on `antigravity/work`. Keep the main checkout separate.
- Gemini's CSV fixtures, earlier review fixes, and [manual checklist](MAP_QA.md) through commit `2d0d70a` are included in the Codex branch. The checklist records the original manual testing plan.
- [Browser results](MAP_RESULTS.md) describe the checks on the redesigned map. Additional reviewers should identify the commit tested and distinguish manual checks from automation.
- Review the changes through pull requests. Preserve the existing site configuration in `website/.openai/hosting.json`. A registered project does not indicate a live deployment.

## Run and verify

Use the [website README](../website/README.md) to start the static app and run syntax and data checks. MapLibre GL renders buildings and vector tiles. Leaflet provides the fallback. The site reads CSVs in the browser. A reload clears imported records.

The proposed CSV schema is implemented in `website/dist/data.js`. The website, template and parser must stay consistent. Keep actual well data and credentials out of the public repository.

The [project brief](PROJECT_BRIEF.md) lists the decisions needed for future modeling.

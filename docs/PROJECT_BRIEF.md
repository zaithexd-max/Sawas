# Sawas project brief

The 2D and 3D map is ready for review. See [browser results](MAP_RESULTS.md).

Repository name: Sawas
Visibility: public
GitHub owner: zaithexd-max
Repository: https://github.com/zaithexd-max/Sawas

## Current scope

Build the English well-monitoring website first, then add AI later. The first version uses browser-local CSV imports and explicitly fictional sample data. Source statuses are displayed without inferring contamination.

## Decisions needed for AI

- Real dataset, column units, and target contamination label.
- Laboratory criteria and red-well thresholds.
- Dependencies and evaluation plan for Random Forest, graph models, and uncertainty.

## Ready

- Shared instructions for human contributors and AI assistants.
- Task and pull request templates.
- Multiple-assistant ownership and handoff workflow.

Website source and run instructions are in `website/`. Continuation details are in `docs/CODEX_HANDOFF.md`.

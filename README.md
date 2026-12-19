# Sawas

A well-monitoring website and shared workspace for human contributors and AI coding assistants.

The first website is in [website/](website/README.md). Run `npm start` from that folder, then open http://127.0.0.1:4173. It includes browser-local CSV imports, a map, a searchable well inventory, and source-status filters. AI models will be added later.

Start with [the Copilot guide](docs/COPILOT_START.md). The project includes three selectable roles: Sawas Planner, Sawas Builder, and Sawas Reviewer.

## Working together

1. Open an issue describing the desired outcome and acceptance criteria.
2. Give the issue to your preferred coding assistant with access to this repository.
3. Work on a separate branch for each task.
4. Open a pull request describing the changes and how they were checked.
5. Review the changes before merging.

Repository instructions are in `AGENTS.md`. A task template and pull request checklist are provided in `.github/`.

See [AI collaboration](docs/AI_COLLABORATION.md) for using multiple assistants on separate tasks, and [the project brief](docs/PROJECT_BRIEF.md) for the decisions needed before building the application. Entry points for Claude Code and GitHub Copilot are included.

These files guide assistants; they do not activate an AI service. Each contributor must connect their chosen assistant separately. No paid service or automated AI workflow is configured.

Real datasets, contamination criteria, and the later machine-learning pipeline still need to be agreed with the owner.

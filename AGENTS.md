# Contributor and AI assistant instructions

- Read the README and the task before editing files.
- Keep changes focused on the requested outcome and preserve unrelated work.
- Ask for missing product requirements before selecting a technology stack.
- Use a separate branch for each task and submit changes through a pull request.
- Keep credentials, personal data, and local environment files out of commits.
- Run relevant checks when available. Report what was checked and any remaining limitations accurately.
- Explain changes in plain language so the owner can review them.
- Do not deploy, purchase services, or enable paid AI automation without the owner's instruction.

## Working with multiple assistants

- Use `docs/AI_COLLABORATION.md` to assign independent tasks and record handoffs.
- Give every active task one owner, a separate branch or worktree, and an explicit file scope.
- Do not edit files owned by another active task without coordinating first.
- Separate implementation and review when more than one assistant is available.
- Record decisions and verification results in the task issue or pull request so another assistant can continue.
- Keep authentication and service setup outside tracked files. Instruction files do not grant access to external services.

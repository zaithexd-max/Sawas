# Working with several AI assistants

Sawas uses shared instructions and separate Git branches so multiple assistants can contribute without overwriting each other's work. This is a collaboration workflow, not a running autonomous agent service.

## Roles

| Role | Responsibility | Deliverable |
| --- | --- | --- |
| Coordinator | Clarify requirements and split independent tasks | Issues with acceptance criteria and file scopes |
| Builder | Implement an assigned task | Focused pull request |
| Reviewer | Inspect a builder's changes and check behavior | Findings and verification results |

Use any available assistant for each role. One assistant may fill several roles sequentially. For simultaneous work, use separate sessions and separate worktrees or clones.

## Task handoff

Give each assistant this brief:

```text
Project: Sawas
Task: <issue number and requested outcome>
Role: <coordinator, builder, or reviewer>
Branch: <task branch>
Owned files: <paths this task may change>
Acceptance criteria: <observable results>
Read AGENTS.md and docs/AI_COLLABORATION.md first.
Do not change another task's files without coordinating.
Finish with a summary, checks performed, and unresolved questions.
```

## Separate workspaces

After the repository has its first commit, create a distinct branch and worktree for each builder:

```sh
git worktree add ../Sawas-feature-one -b task/feature-one
git worktree add ../Sawas-feature-two -b task/feature-two
```

Open each worktree in its assigned assistant. Review and merge pull requests one at a time, then update the remaining branches before continuing.

## Connecting assistants

- Codex: open this project and read the shared `AGENTS.md` instructions.
- Claude Code: the `CLAUDE.md` entry point directs it to the same instructions.
- GitHub Copilot: `.github/copilot-instructions.md` supplies repository guidance.
- Other assistants: explicitly include `AGENTS.md` and the task brief in their context.

Each service requires its own account and access. No subscriptions, API keys, or background AI jobs are enabled by these files.

Reference: [GitHub Copilot customization](https://docs.github.com/en/copilot/reference/customization-cheat-sheet).

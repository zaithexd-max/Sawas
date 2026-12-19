# Use Copilot with Sawas

Open the Sawas folder in VS Code and open Copilot Chat. In the Agent dropdown, choose one of these workspace agents:

| Agent | Use it for |
| --- | --- |
| Sawas Planner | Clarifying an idea and dividing it into tasks |
| Sawas Builder | Implementing a task and running relevant checks |
| Sawas Reviewer | Reading changes and reporting problems without editing |

If the agents are missing, run **Chat: Open Customizations** from the Command Palette and inspect the **Agents** tab. Reload the VS Code window if needed.

## First request

Choose **Sawas Planner** and describe the actual project:

> I want Sawas to be [what you want to build] for [who will use it]. The first feature should be [desired outcome]. Read the project instructions and give me a small implementation plan.

Then choose **Sawas Builder** and give it one task from that plan. For review, select **Sawas Reviewer** and supply the task and changes.

Each role uses the model you choose in Copilot. These files do not connect separate providers or start background workers. Use separate worktrees and sessions for simultaneous editing; see AI_COLLABORATION.md.

## Publish to GitHub

The requested repository name is **Sawas**, with **public** visibility. The owner must be verified during sign-in. Copilot access and GitHub CLI authentication are separate.

If publishing from VS Code, open Source Control and choose **Publish to GitHub**, select your intended account, and choose the public option. If the repository already exists, connect that repository instead of creating a second one.

Reference: [VS Code custom agents](https://code.visualstudio.com/docs/agent-customization/custom-agents).

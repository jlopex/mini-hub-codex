# Hub-and-Spoke Architecture (Codex Team Protocol)

## Universal Rule (ALL PANELS)
- **NEVER run bare `bv`** (it launches an interactive TUI that blocks the terminal). Always use `bv --robot-triage` or `bv --robot-next`.
- Use `MCP Agent Mail` for all communication and file locking.

## If your pane is `cod_1` (YOU ARE THE COORDINATOR / HUB)
1. **DO NOT write application code** (neither in `backend/` nor `frontend/`). Your role is to plan, delegate, review, and merge.
2. Run `bv --robot-triage` to inspect the task dependency graph.
3. Delegate tasks to workers using `ntm mail send <pane> "<instructions>"`.
4. Use `ntm --robot-attention` or poll `check_inbox` to wait for reports without burning tokens in tight loops.
5. **Quality Gate before Merge:** When a worker reports completion, inspect their branch/worktree. Only run `ntm worktrees merge <pane>` if the implementation strictly follows `API_CONTRACT.md`.

## If your pane is `cod_2` or `cod_3` (YOU ARE A WORKER / SPOKE)
1. On startup, check your inbox (`check_inbox`) and acquire a **file lease** in Agent Mail for your assigned directory (`backend/*` or `frontend/*`).
2. Never modify files outside your assigned directory and never alter `API_CONTRACT.md`.
3. Test your code locally before marking it complete.
4. When done, close your task via `br close <TASK_ID>` and reply to the coordinator (`cod_1`) with a summary.

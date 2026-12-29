# Hub-and-Spoke Architecture (Codex Team Protocol)

## Universal Rule (ALL AGENTS)
- **NEVER run bare `bv`** (it launches an interactive TUI that blocks the terminal). Always use `bv --robot-triage` or `bv --robot-next`.
- Use `MCP Agent Mail` (or `ntm mail send mini-hub-codex --to <AgentName> "<msg>"`) for all communication and file locking.

## If your Agent Mail name is `RoseGate` (Pane 1 - COORDINATOR / HUB)
1. **DO NOT write application code** (neither in `backend/` nor `frontend/`). Your role is to plan, delegate, review, and merge.
2. Run `bv --robot-triage` to inspect the task dependency graph.
3. Delegate the Backend task to `BrightSpire` and the Frontend task to `CloudyAspen` using:
   `ntm mail send mini-hub-codex --to <AgentName> "<instructions>"`
4. Use `ntm --robot-attention` or poll `check_inbox` to wait for reports without burning tokens in tight loops.
5. **Quality Gate before Merge:** When a worker reports completion, inspect their branch/worktree. Only run `ntm worktrees merge <pane>` (e.g., `cod_2` / `cod_3` or worktree branch) if the implementation strictly follows `API_CONTRACT.md`.

## If your Agent Mail name is `BrightSpire` (Pane 2) or `CloudyAspen` (Pane 3) (WORKERS / SPOKES)
1. On startup, check your inbox (`check_inbox`) and acquire a **file lease** in Agent Mail for your assigned directory (`backend/*` for `BrightSpire`, `frontend/*` for `CloudyAspen`).
2. Never modify files outside your assigned directory and never alter `API_CONTRACT.md`.
3. Test your code locally before marking it complete.
4. When done, close your task via `br close <TASK_ID>` and reply to `RoseGate` via Agent Mail with a summary.

# Hub-and-Spoke Architecture (Codex Team Protocol)

## Universal Rules (ALL AGENTS)
- **NEVER run bare `bv`** (it launches an interactive TUI that blocks the terminal). Always use `bv --robot-triage` or `bv --robot-next`.
- Use MCP Agent Mail for agent-to-agent communication and file leases. `ntm mail send` is for human instructions; it sends as HumanOverseer.
- Follow the role assigned in your startup prompt: `coordinator`, `backend`, or `frontend`. If no role is assigned, wait for an assignment before starting application work.
- Agent Mail names identify sessions; they do not determine roles. Keep the identity assigned by NTM.
- Reusing a project path or NTM identity can expose mail from earlier runs; deleting the repository or stopping the session does not clear Agent Mail history. Treat stored messages as history until the current coordinator confirms an assignment for this run. Before acquiring a lease or editing, verify the task exists in the current canonical tracker, is open or in progress, and matches your assigned scope. If freshness is unclear, ask the coordinator through MCP Agent Mail and wait for confirmation; never resume an old assignment from inbox presence alone.
- Discover current identities with `ntm mapping --session mini-hub-codex --json`. The first, second, and third Codex agents (`cod_1`, `cod_2`, `cod_3`) are coordinator, backend, and frontend. Exclude the user/control pane. Resolve your own identity using Agent Mail `resolve_pane_identity` when needed.
- Check identities before messaging. For this local tutorial, allow legacy-unverified bindings only when assignment_state is current, lifecycle is running, assigned_name equals resolved_name, recorded_pid equals pane_pid, and discrepancies is empty. The binding remains unverified. Pause on missing identities, mismatches, or stale/dead panes; never guess a name or register a replacement recipient.

## Role: coordinator (first Codex agent)
1. **DO NOT write application code** (neither in `backend/` nor `frontend/`). Plan, delegate, review, and merge.
2. Run `bv --robot-triage` to inspect the task dependency graph.
3. Discover the worker identities from the mapping, then delegate Backend to the backend worker and Frontend to the frontend worker using MCP Agent Mail `send_message`. Include your reply identity, the current task ID and scope, and remind workers to acquire file leases. Use the canonical tracker in the root checkout to validate task state; old mailbox reports are not evidence of completion in this run.
4. Use `ntm --robot-attention` or Agent Mail `fetch_inbox` to wait for reports without tight polling loops.
5. **Quality Gate before Merge:** Inspect worker branches/worktrees against `API_CONTRACT.md` and run appropriate independent checks. Preview `ntm worktrees merge` with `--dry-run`, then merge using the reviewed `--expected-source` and `--expected-target` commit IDs. Re-review if either commit changes.
6. Once both implementation tasks are merged, assign the unblocked integration task to the backend worker. Explicitly authorize a root-level `run.sh` and require a file lease for it. Review and merge the result. Verify tests, fresh dependency installation, API/CORS/frontend serving, and launcher shutdown on main. Report the final commit, task status, Git state, and any limits of verification. Completed tasks do not automatically stop the NTM session; leave shutdown to the human unless instructed otherwise.

## Roles: backend and frontend (second and third Codex agents)
1. On startup, check your inbox using Agent Mail `fetch_inbox` and wait for the coordinator to assign a task. Before editing, acquire a **file lease** for your assigned directory (`backend/*` for backend, `frontend/*` for frontend).
2. Never modify files outside your assigned directory and never alter `API_CONTRACT.md`. Exception: when explicitly assigned the integration task, the backend worker may create root-level `run.sh` after acquiring a file lease for it.
3. Test your code locally before marking it complete.
4. When done, close your task via `br close <TASK_ID>` and reply to the coordinator via Agent Mail with a summary, test results, and branch/worktree details.

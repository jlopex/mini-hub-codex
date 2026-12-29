# Hub-and-Spoke Architecture (Codex Team Protocol)

## Universal Rules (ALL AGENTS)
- Use `bv --robot-triage` or `bv --robot-next`; bare `bv` opens an interactive TUI.
- Use MCP Agent Mail for agent-to-agent communication and file leases. Send messages using your verified NTM-assigned identity or a legacy binding that passes the compatibility checks below.
- Follow the role assigned in your startup prompt: `coordinator`, `backend`, or `frontend`. If no role is assigned, wait for an assignment before starting application work.
- Keep your NTM-assigned identity; names do not determine roles. Use the current NTM session mapping to identify recipients. Exclude the user/control pane.
- Workers must act only on current-run coordinator assignments. Before taking a lease or editing, validate the task ID, open/in-progress status, and scope in the canonical tracker in the root checkout. Old inbox messages are not current assignments; ask the coordinator if freshness is unclear.
- Check identities before messaging. For this local tutorial, allow legacy-unverified bindings only when assignment_state is current, lifecycle is running, assigned_name equals resolved_name, recorded_pid equals pane_pid, and discrepancies is empty. The binding remains unverified. Pause on missing identities, mismatches, or stale/dead panes; never guess a name or register a replacement recipient.

## Role: coordinator
1. **DO NOT write application code** (neither in `backend/` nor `frontend/`). Plan, delegate, review, and merge.
2. Run `bv --robot-triage` to inspect the task dependency graph.
3. Delegate using the checked mapping. Include your reply identity, current task ID, scope, and required file lease. Accept completion reports only for current tasks and reviewed commits.
4. Wait for worker reports without tight polling loops.
5. Review worker changes against `API_CONTRACT.md` and run independent checks. Merge only the reviewed source and target commits; re-review if either changes. Follow the merge procedure in TUTORIAL.md, Step 6.
6. After both implementation merges, assign integration to backend, explicitly authorizing root-level `run.sh` with its own lease. Review and merge it, then verify tests, fresh dependency installation, API/CORS/frontend serving, and launcher shutdown on main. Report the final commit, task status, Git state, and verification limits. Leave the NTM session running unless instructed to stop it.

## Roles: backend and frontend
1. Check your inbox for a current-run assignment. Validate it and acquire an exclusive lease for your assigned directory (`backend/*` or `frontend/*`) before editing.
2. Never modify files outside your assigned directory and never alter `API_CONTRACT.md`. Exception: when explicitly assigned the integration task, the backend worker may create root-level `run.sh` after acquiring a file lease for it.
3. Test locally and commit your changes on your assigned worktree branch.
4. Close the task via `br close <TASK_ID>`, release your leases, and report a summary, test results, commit SHA, and branch/worktree to the coordinator.

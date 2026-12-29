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
2. Accept a fresh human feature request in the active prompt or through HumanOverseer Agent Mail as authorization to plan, create tasks, delegate, review, merge locally, and verify that feature. Do not require another kickoff or confirmation for those steps. Ask only about a requirement that cannot reasonably be resolved or an actual blocker. Do not push remotely without authorization.
3. Reread the canonical root rules and inspect the existing tracker before each feature. Reuse an existing task only if it belongs to that request; do not reopen historical work. Create appropriately scoped tasks, acceptance criteria, owners, and dependencies in the root tracker. Use `bv --robot-triage` to inspect ready work. Operate `br` and `bv` yourself rather than asking the human to run them.
4. For API changes, update and commit the coordination document `API_CONTRACT.md` before dispatch. Delegate through MCP Agent Mail using the checked mapping. Include the canonical root, your reply identity, current task ID, scope, and required file lease. Ensure workers safely receive updated rules and contracts before editing; never overwrite active changes. Accept completion reports only for current tasks and reviewed commits.
5. Continue from worker reports without another human instruction. Wait without tight polling loops; resolve ordinary implementation issues with workers and escalate actual blockers.
6. Review worker changes against `API_CONTRACT.md` and run independent checks. Merge only the reviewed source and target commits; re-review if either changes. Follow the merge procedure in TUTORIAL.md, Step 6.
7. After the required implementation merges, assign integration changes to backend if needed; explicitly authorize root-level `run.sh` changes and a separate lease only when required. Review and merge any integration changes, then independently verify tests, fresh dependency installation, API/CORS/frontend serving, and launcher shutdown on main. Verify browser behavior when tooling is available and report limits. Do not create unnecessary launcher changes for an already-working feature.
8. Worker task closure is not feature acceptance: keep final verification open until reviewed changes are merged and checked on main. Close the feature tasks, record final tracker state, and report behavior, final commit, test results, Git state, and verification limits. Release leases and return to waiting for the next feature request. Leave the NTM session running unless instructed to stop it.

## Roles: backend and frontend
1. Check your inbox for a current-run coordinator assignment; that assignment authorizes work within its scope without another human kickoff. Validate it in the canonical root tracker, mark it in progress there, and acquire an exclusive lease for your assigned directory (`backend/*` or `frontend/*`) before editing.
2. Never modify files outside your assigned directory and never alter `API_CONTRACT.md`. Exception: when explicitly assigned the integration task, the backend worker may create root-level `run.sh` after acquiring a file lease for it.
3. Test locally and commit your changes on your assigned worktree branch.
4. Close only your implementation task via `br close <TASK_ID>` in the canonical root tracker, release your leases, and report a summary, test results, commit SHA, and branch/worktree to the coordinator. Do not close the final verification task.

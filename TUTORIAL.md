# Autonomous Hub-and-Spoke AI Coding Tutorial

Build a coordinated frontend and backend application with a Hub-and-Spoke team: one coordinator plans and reviews, while two workers implement the application in isolated Git worktrees.

After the one-time setup, your normal interaction is to give the coordinator a feature request and receive a verified result. The coordinator operates the task tracker and communicates with workers. NTM keeps the team running; automatic scheduling and workflow templates are optional extensions, not prerequisites.

| Setup | Tools |
| --- | --- |
| Orchestration | `ntm` + MCP Agent Mail |
| Task tracking and triage | `br` (Beads) + `bv` (Beads Viewer) |
| Environment | macOS + MacPorts + Fish shell + OpenAI Codex CLI |

| Codex agent | Role | Responsibilities | File lease |
| --- | --- | --- | --- |
| 1 | Hub / Coordinator | Plan, triage, delegate, review, and merge | As needed for coordination files |
| 2 | Spoke / Backend | Build the REST API in an isolated worktree | `backend/*` |
| 3 | Spoke / Frontend | Build the web UI in an isolated worktree | `frontend/*` |

## Contents

- [Prerequisites](#prerequisites)
- [Step 1: Initialize the project and API contract](#step-1-initialize-the-project-and-api-contract)
- [Step 2: Create the team rules](#step-2-create-the-team-rules)
- [Step 3: Build the task dependency graph](#step-3-build-the-task-dependency-graph)
- [Step 4: Spawn the team with assigned roles](#step-4-spawn-the-team-with-assigned-roles)
- [Step 5: Check role and identity discovery](#step-5-check-role-and-identity-discovery)
- [Step 6: Monitor, verify, and run the application](#step-6-monitor-verify-and-run-the-application)
- [Step 7: Request the next feature](#step-7-request-the-next-feature)

> **Command conventions:** Run commands from Fish unless a block says otherwise. Replace all `<PLACEHOLDERS>` with actual values before running a command. Run project commands from the repository root.
> **Agent rule:** Always use `bv --robot-triage` or `bv --robot-next`; bare `bv` opens an interactive TUI and can block an agent.

## Prerequisites

Ensure your system has the required base packages, Codex CLI, and the 4 Flywheel tools installed and running before starting the tutorial.

### 1. System PATH and base packages

Add MacPorts and local binary paths to your universal Fish configuration and install tmux, git, curl, and nodejs:

```fish
mkdir -p ~/.local/bin
fish_add_path /opt/local/bin /opt/local/sbin ~/.local/bin

sudo port selfupdate
sudo port install tmux git curl nodejs22 npm10
```

### 2. OpenAI Codex CLI

Install Codex globally and authenticate your session:

```fish
sudo npm install -g @openai/codex
```

Run `codex` once to sign in interactively.

### 3. Flywheel stack

Install the four core orchestration binaries:

```fish
# 1. NTM (Named Tmux Manager - Swarm Orchestrator)
curl -fsSL "https://raw.githubusercontent.com/Dicklesworthstone/ntm/main/install.sh?"(date +%s) | bash -s -- --easy-mode

# 2. br (Beads Rust - Task graph memory)
curl -fsSL "https://raw.githubusercontent.com/Dicklesworthstone/beads_rust/main/install.sh?"(date +%s) | bash

# 3. bv (Beads Viewer - Triage & critical path engine)
curl -fsSL "https://raw.githubusercontent.com/Dicklesworthstone/beads_viewer/main/install.sh?"(date +%s) | bash

# 4. MCP Agent Mail (Mail bus & file lease locking)
curl -fsSL "https://raw.githubusercontent.com/Dicklesworthstone/mcp_agent_mail_rust/main/install.sh?"(date +%s) | bash
```

### 4. Background services and verification

Start the Agent Mail server and verify that ntm detects all dependencies:

```fish
# Start the MCP Agent Mail server in the background
am serve &

# Verify NTM detects tmux, codex, br, bv, and Agent Mail
ntm deps -v
```

## Step 1: Initialize the project and API contract

> **Project naming:** `ntm spawn <session-name>` maps the session name to your directory name (or `projects_base` in `~/.config/ntm/config.toml`). Use `mini-hub-codex` consistently for this tutorial.

For a separate iteration, use a fresh directory and session name, such as `mini-hub-codex-2`. Replace the session name consistently in commands, `AGENTS.md`, and marching orders. Use the actual task IDs returned by `br`; their prefix alone does not establish which project an agent is working in.

Agents require `AGENTS.md` for the complete team protocol and `API_CONTRACT.md` for application behavior. The merge procedure is included directly in `AGENTS.md`. This tutorial is a human reference, not a required agent input. Optionally keep a local copy using the reference repository path below.

```fish
mkdir -p ~/mini-hub-codex; and cd ~/mini-hub-codex
git init -b main
mkdir -p backend frontend
# Optional: keep this human reference locally.
cp '<REFERENCE_REPOSITORY>/TUTORIAL.md' TUTORIAL.md

printf '%s\n' '.DS_Store' 'backend/node_modules/' 'frontend/node_modules/' '.ntm/*' '!.ntm/marching-orders.txt' > .gitignore

printf '%s\n' '# API Contract - Minimal Task Manager
- Backend URL: http://localhost:3000 (Must enable CORS for *)
- Frontend URL: http://localhost:8080
- Endpoints:
  1. GET /api/tasks -> Returns HTTP 200 and JSON array: [{"id": 1, "title": "Sample task", "done": false}]
  2. POST /api/tasks -> Accepts JSON: {"title": "Task text"} -> Returns HTTP 201 and the created object
  3. PATCH /api/tasks/:id -> Toggles \'done\' boolean -> Returns HTTP 200 and the updated object
' > API_CONTRACT.md

br init
git add .
git commit -m "chore: initial project structure and API contract"
```

## Step 2: Create the team rules

Codex automatically reads `AGENTS.md` at startup. Create the base rules before spawning so every worktree inherits them:

```fish
printf '%s\n' '# Hub-and-Spoke Architecture (Codex Team Protocol)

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
6. Review worker changes against `API_CONTRACT.md` and run independent checks. Both worker and target checkouts must be clean before merging. Preview with `ntm worktrees merge <AGENT_SLOT> --session <CURRENT_SESSION> --dry-run --json` using the checked slot and current session. Compare the proposed source and target SHAs with the reviewed worker commit and current main. Merge only those revisions with `ntm worktrees merge <AGENT_SLOT> --session <CURRENT_SESSION> --expected-source <REVIEWED_WORKER_SHA> --expected-target <REVIEWED_MAIN_SHA> --json`. If either SHA changes, repeat review, checks, and preview before merging. Preserve unrelated changes; do not reset or overwrite them.
7. After the required implementation merges, assign integration changes to backend if needed; explicitly authorize root-level `run.sh` changes and a separate lease only when required. Review and merge any integration changes, then independently verify tests, fresh dependency installation, API/CORS/frontend serving, and launcher shutdown on main. Verify browser behavior when tooling is available and report limits. Do not create unnecessary launcher changes for an already-working feature.
8. Worker task closure is not feature acceptance: keep final verification open until reviewed changes are merged and checked on main. Close the feature tasks, record final tracker state, and report behavior, final commit, test results, Git state, and verification limits. Release leases and return to waiting for the next feature request. Leave the NTM session running unless instructed to stop it.

## Roles: backend and frontend
1. Check your inbox for a current-run coordinator assignment; that assignment authorizes work within its scope without another human kickoff. Validate it in the canonical root tracker, mark it in progress there, and acquire an exclusive lease for your assigned directory (`backend/*` or `frontend/*`) before editing.
2. Never modify files outside your assigned directory and never alter `API_CONTRACT.md`. Exception: when explicitly assigned the integration task, the backend worker may create root-level `run.sh` after acquiring a file lease for it.
3. Test locally and commit your changes on your assigned worktree branch.
4. Close only your implementation task via `br close <TASK_ID>` in the canonical root tracker, release your leases, and report a summary, test results, commit SHA, and branch/worktree to the coordinator. Do not close the final verification task.' > AGENTS.md

git add AGENTS.md
git commit -m "docs: add base Hub-and-Spoke protocol in AGENTS.md"
```

## Step 3: Build the task dependency graph

For the normal coordinator-driven flow, leave the tracker empty and continue to Step 4. Your initial build request authorizes the coordinator to create the tasks, acceptance criteria, owners, and dependencies. You do not need to operate `br` yourself. The coordinator can use separate launcher and final verification tasks, rather than combining them into one integration task.

The commands below are an optional manual exercise to understand dependencies. If you choose it, create the three tasks and link integration so it stays blocked until both backend and frontend complete; tell the coordinator to use this current initial graph instead of duplicating it:

```fish
# Task 1: Backend
br create "Build REST API in backend/ (Node/Express with in-memory array) matching API_CONTRACT.md" --priority 1

# Task 2: Frontend
br create "Build web UI in frontend/ (clean HTML/CSS/JS) connected to localhost:3000 matching API_CONTRACT.md" --priority 1

# Task 3: Integration & Smoke Test
br create "Create run.sh in root to start backend and frontend on macOS, and verify endpoints with curl" --priority 2

# Inspect generated IDs
br list
```

Replace the placeholders with the actual IDs shown by `br list`:

| Placeholder | Task |
| --- | --- |
| `<ID_1>` | Backend |
| `<ID_2>` | Frontend |
| `<ID_3>` | Integration and smoke test |

The integration task depends on both implementation tasks. Backend and frontend can proceed in parallel.

```fish
br dep add <ID_3> <ID_1>
br dep add <ID_3> <ID_2>

git add .beads/
git commit -m "chore: define initial task dependency graph"
br ready
```

Only backend and frontend should be ready. Integration must remain blocked until both are closed.

## Step 4: Spawn the team with assigned roles

Use stable roles in the instructions. Let NTM manage the Agent Mail identities and let the coordinator discover the current recipients automatically.

Create startup instructions for the three agents, with one `pane:N` entry per line. Marching-order selectors use zero-based agent positions, excluding the user/control pane. `pane:0`, `pane:1`, and `pane:2` address `cod_1`, `cod_2`, and `cod_3`, respectively. Derive the session name from the canonical project directory so the coordinator receives the same name passed to `ntm spawn`:

```fish
set team_session (basename (pwd))
mkdir -p .ntm
printf '%s\n' \
    "pane:0 You are the coordinator. Read AGENTS.md and API_CONTRACT.md from the canonical root checkout. Keep your NTM-assigned Agent Mail identity and discover current recipients with ntm mapping --session $team_session --json. Report readiness and wait for a fresh human feature request, either in this prompt or through HumanOverseer Agent Mail. Each fresh request authorizes the feature intake and delivery procedure in AGENTS.md without another kickoff: plan tasks in the root tracker, delegate through MCP Agent Mail, review, merge locally, verify, and report. Do not write application code or push remotely. Ignore historical assignments and completion reports. After delivery, wait for the next feature request and leave the session running." \
    'pane:1 You are the backend worker. Read AGENTS.md and API_CONTRACT.md from the canonical root checkout. Keep your NTM-assigned Agent Mail identity. Report readiness and wait for a current-run coordinator assignment through MCP Agent Mail. That assignment authorizes scoped work without another human kickoff. Validate its task ID, status, and scope in the canonical root tracker, safely receive current rules and contract, and acquire an exclusive backend/* lease before editing. Test and commit on your assigned worktree branch, close only your implementation task in the root tracker, release leases, and report to the coordinator. Ignore historical assignments; do not edit outside assigned scope.' \
    'pane:2 You are the frontend worker. Read AGENTS.md and API_CONTRACT.md from the canonical root checkout. Keep your NTM-assigned Agent Mail identity. Report readiness and wait for a current-run coordinator assignment through MCP Agent Mail. That assignment authorizes scoped work without another human kickoff. Validate its task ID, status, and scope in the canonical root tracker, safely receive current rules and contract, and acquire an exclusive frontend/* lease before editing. Test and commit on your assigned worktree branch, close only your implementation task in the root tracker, release leases, and report to the coordinator. Ignore historical assignments; do not edit outside assigned scope.' \
    > .ntm/marching-orders.txt

git add -f .ntm/marching-orders.txt
git commit -m "docs: define startup roles for the three agents"

git status --short --branch
git ls-files AGENTS.md API_CONTRACT.md .ntm/marching-orders.txt
ntm deps -v
```

Confirm the repository is clean, all three operational files are listed as tracked, and required tools are available, then launch. The session name must resolve to this project directory under NTM's configured `projects_base`; check the actual working directory in Step 5 before dispatch:

```fish
ntm spawn "$team_session" --cod=3 --worktrees --marching-orders .ntm/marching-orders.txt --no-recovery --no-cass-context --verify-boot --safety
```

The startup prompts assign roles and leave the team ready for human requests. The first, second, and third Codex agents are `cod_1`, `cod_2`, and `cod_3`. NTM normally also creates a user/control pane, which is not an agent role.

For the initial build, submit one request in the coordinator pane:

> Build the minimal task manager described in API_CONTRACT.md. Create and manage the required tasks, coordinate backend and frontend, provide run.sh, review and merge the changes, and verify the integrated application. Report the result and leave the session running.

The coordinator handles task assignment and delivery from there. After this build, the same session accepts additional features as described in Step 7. A fresh request in the coordinator prompt or through HumanOverseer Agent Mail authorizes its execution; the startup prompts do not impose a permanent setup-only restriction.

> **Version check:** The second iteration was completed with NTM 1.42.0 and Codex CLI 0.178.0. Role delivery confirmed the zero-based marching-order selectors above. Confirm your installation supports these flags with `ntm spawn --help` and `ntm mapping --help`. `--verify-boot` checks that the agents reached working prompts; role delivery and identity checks follow in Step 5. `--no-recovery` and `--no-cass-context` exclude previous-session context from this fresh run; `--safety` refuses an existing session.

### Reusing existing worktrees

Commit instruction changes before spawning. Existing worktrees can retain older `AGENTS.md` files even when the root checkout has newer instructions. Before restarting a team, inspect `git worktree list` and each worktree's status and HEAD. For clean, inactive worktrees whose branches can fast-forward to `main`, update each one with:

```fish
git -C .ntm/worktrees/mini-hub-codex/cod_1 merge --ff-only main
git -C .ntm/worktrees/mini-hub-codex/cod_2 merge --ff-only main
git -C .ntm/worktrees/mini-hub-codex/cod_3 merge --ff-only main
```

Stop if any update fails; inspect the branch instead of resetting it. Do not update branches while workers are editing. Verify all three worktrees received the instruction changes. Restart agents after updating startup instructions: changing the file alone does not replace instructions already loaded into a running conversation. In the second iteration, one worker paused because its loaded rules still rejected legacy bindings; the human explicitly confirmed the compatibility exception before it resumed.

## Step 5: Check role and identity discovery

Refresh and inspect the current mapping after startup:

```fish
ntm mapping --session mini-hub-codex --json
```

The coordinator reads this mapping itself. You do not need to copy generated names into `AGENTS.md` or startup prompts. Pause dispatch on missing identities, mismatches, stale/dead panes, or unverified bindings outside the local compatibility rule below. Refresh the mapping after restarting or replacing an agent.

Each invocation of `ntm mapping` refreshes identity observations. Check assignments, name agreement, PID agreement, lifecycle, binding verification, and the top-level `discrepancies` list. Refreshing reports disagreements; it does not repair them by renaming agents. Recovered names can be reused after a previous pane is no longer live, so a familiar name alone does not establish the current binding.

Agents can use MCP Agent Mail `resolve_pane_identity` to resolve their own pane binding and `fetch_inbox` to read assignments and reports. The coordinator can use `ntm --robot-attention` to wait for activity rather than polling in a tight loop.

### Legacy identity compatibility in the local tutorial

The second iteration reported `legacy-unverified` bindings with `binding_verified: false`. All three entries had current assignments, running panes, equal assigned/resolved names, matching recorded/pane PIDs, and an empty `discrepancies` list. These checks do not make a legacy binding verified.

The base rules in Step 2 and the repository's `AGENTS.md` include this compatibility exception for the local tutorial, so fresh copies inherit it without a separate per-run edit:

> Check identities before messaging. For this local tutorial, allow legacy-unverified bindings only when assignment_state is current, lifecycle is running, assigned_name equals resolved_name, recorded_pid equals pane_pid, and discrepancies is empty. The binding remains unverified. Pause on missing identities, mismatches, or stale/dead panes; never guess a name or register a replacement recipient.

Ensure every agent receives the same rule before startup. A matching legacy binding under this rule does not require another confirmation. If an already-running worker pauses under older instructions, tell it that the current rule applies and require it to reread the current rules and refresh the mapping before proceeding. In the completed run, the backend then acknowledged its assignment, acquired its file lease, and notified the coordinator through MCP Agent Mail.

| Concept | Example | Purpose |
| --- | --- | --- |
| Role | `backend` | Defines responsibilities and allowed files |
| Agent slot | `cod_2` | Identifies the second Codex agent in this tutorial |
| Agent Mail identity | Generated name shown by `ntm mapping` | Addresses messages and owns file leases |

### Confirm startup roles and delegation

Agent Mail history survives repository deletion and session shutdown. Reusing the same project path and agent identities can therefore expose old assignments, even with `--no-recovery --no-cass-context`. In the repeat run, the frontend initially selected an earlier inbox assignment before receiving the new one. It recovered by checking the tracker and obtaining the current task ID from the coordinator. Require a current-run coordinator assignment and validate its task ID and status in the canonical tracker before taking a lease or editing. If freshness is unclear, wait for coordinator confirmation. A distinct project path for each iteration also separates project mail histories.

Use the pane IDs from the current mapping to inspect each agent's output. Substitute the current IDs; they can change between runs:

```fish
tmux capture-pane -p -t '<COORDINATOR_PANE_ID>' -S -80
tmux capture-pane -p -t '<BACKEND_PANE_ID>' -S -80
tmux capture-pane -p -t '<FRONTEND_PANE_ID>' -S -80
```

After submitting the initial build request, check that `cod_1` received the coordinator prompt and dispatched assignments through MCP Agent Mail. Check that `cod_2` and `cod_3` received their respective roles and assignments, acquired their directory leases before editing, and started work. A successful boot alone does not confirm these steps. Once both workers are progressing, monitor coordinator reports instead of repeatedly intervening in their conversations.

Agent Mail also accepts explicit task-style names, but changing an NTM-managed identity requires keeping its pane binding consistent. This tutorial keeps NTM-assigned names and discovers them automatically. NTM personas and workflow roles are available for more advanced setups; this three-agent exercise only needs startup role prompts.

Use MCP Agent Mail for messages **between agents**. `ntm mail send` sends as **HumanOverseer**, so reserve it for your own interventions. For example, after looking up the current coordinator identity:

```fish
ntm mail send mini-hub-codex --to <CURRENT_COORDINATOR_NAME> "Report progress and any blockers."
```

## Step 6: Monitor, verify, and run the application

### 1. Monitor live activity

```fish
ntm dashboard mini-hub-codex
```

Press `q` to exit the dashboard. To inspect live panes, run `ntm attach mini-hub-codex`; detach from tmux with **Ctrl+b**, then **d**, to leave the agents running.

#### Leave the terminal view without stopping agents

Press **Ctrl+b**, release both keys, then press **d**. This detaches your terminal while the agents keep running. Return with `ntm attach mini-hub-codex`.

`q` exits the NTM dashboard, not an attached tmux view. Commands such as `exit`, **Ctrl+d**, and **Ctrl+c** act on the selected shell or agent; they are not detach commands. Closing a worker pane can end its agent while leaving the session and other panes alive.

#### Recover from accidentally closed worker panes

Inspect the session before restarting anything. Run these from the canonical project root, using your actual session name:

```fish
set team_session 'mini-hub-codex'
ntm list --json
ntm coordinator status "$team_session" --json
ntm mapping --session "$team_session" --json
git status --short --branch
git worktree list
```

Check each listed worker worktree with `git -C '<WORKTREE_PATH>' status --short --branch`. A session can survive with only its coordinator; missing panes appear as stale/exited bindings in the mapping. Pause assignment while those discrepancies exist. Do not send work to an old pane ID or assume a familiar agent name still has the same binding.

For a clean team that has not started implementation, recreating the whole session is a simple recovery. Confirm there is no work in progress, all worktrees are clean, and the tracker has no active tasks before using this path. If implementation has started, inspect and preserve the work and task state before choosing a recovery procedure.

After explicitly deciding to restart this team, stop only its named session, confirm when prompted, then recreate it with the original roles and isolated worktrees:

```fish
ntm kill "$team_session"
ntm spawn "$team_session" --cod=3 --worktrees --marching-orders .ntm/marching-orders.txt --no-recovery --no-cass-context --verify-boot --safety
ntm mapping --session "$team_session" --json
```

Killing the session preserves repository files, commits, and worktrees. It ends the running conversations. Agent Mail history also persists, even with `--no-recovery --no-cass-context`, so agents must disregard historical assignments and validate current tasks. NTM may reuse agent names with new pane IDs and process IDs. Refresh the mapping and repeat Step 5's identity and role checks; successful boot alone is insufficient. Verify both workers send fresh readiness reports and the coordinator acknowledges them before requesting the build. Leave unrelated sessions running.

**Observed in the mini-hub-codex-3 check:** attaching was followed by the backend and frontend panes disappearing, while the coordinator and all Git worktrees survived. After a user-authorized restart, NTM reused WhiteHarbor, PearlKnoll, and RubyCrane with new pane/process bindings. All three role prompts arrived, the bindings passed the documented compatibility checks with no discrepancies, and the team reported readiness. The worktrees stayed clean, the tracker stayed empty, and no build was requested. This verifies recovery before implementation; it does not demonstrate recovery of in-flight work.

On the first launch, the coordinator's role prompt was missing despite `--verify-boot` succeeding. Resending only that original role prompt restored readiness. Record such interventions separately from feature delivery; the restart delivered all three role prompts without that intervention.

### 2. Verify completion

When `ntm dashboard` shows all workers as idle, verify that the work is finished and merged into `main`. Idle status alone does not confirm completion:

```fish
# 1. Inspect the coordinator pane for its final report (use its current pane ID)
tmux capture-pane -p -t '<COORDINATOR_PANE_ID>' -S -80

# 2. Confirm all current-run tasks, including final verification, are closed
br list --all --json

# 3. Confirm all code and run.sh exist on main
ls -la backend/ frontend/ run.sh
git status --short --branch
git log -3 --oneline
```

> **Merge checkpoint:** If tasks are closed in worktrees but changes are missing from `main`, inspect `ntm worktrees status mini-hub-codex`. Review the changes against [API_CONTRACT.md](API_CONTRACT.md) before merging.

The coordinator previews each merge after reviewing the worker commit and testing it. For example, for backend:

```fish
ntm worktrees merge cod_2 --session mini-hub-codex --dry-run --json
```

Check that the proposed source and target commits match the reviewed worker commit and current `main`. Substitute those exact commit IDs before merging:

```fish
ntm worktrees merge cod_2 --session mini-hub-codex --expected-source <REVIEWED_WORKER_SHA> --expected-target <REVIEWED_MAIN_SHA> --json
```

Use `cod_3` for frontend and `cod_2` again for integration. If either commit changes, repeat the review and preview instead of using stale IDs.

Require the coordinator's final report to confirm all current-run tasks are closed, all components are reviewed and merged into `main`, component tests pass there, and an independent smoke test of the merged launcher passes. The second iteration checked GET/POST/PATCH, CORS/preflight, frontend HTML/JS/CSS serving, and shutdown. A worker's completion report or task closure alone does not confirm the merge.

Include fresh dependency installation in the final checks: testing with an existing `node_modules` directory does not exercise that launcher path. Test occupied ports on both IPv4 and IPv6, and verify that termination or failure of either child stops its sibling. The repeat run exposed a macOS socket-reuse case where a bind-only probe missed an existing listener; the worker added connection probes and repeated the conflict tests. These are launcher review criteria, not a requirement to copy a particular implementation. Record which checks ran on worker branches and which were independently repeated on `main`.

Frontend interaction tests with a DOM adapter and mocked API responses do not establish live browser behavior. Perform the browser checks below after the coordinator finishes its HTTP tests, so the two launches do not compete for ports.

### 3. Launch and test the application

```fish
chmod +x run.sh
./run.sh
```

Open [the frontend](http://localhost:8080) in your browser.

- [ ] The task list loads from the backend at `http://localhost:3000`.
- [ ] Adding a task displays the newly created task.
- [ ] Toggling a task updates its completion state.
- [ ] The coordinator confirms the endpoint smoke tests and merges are complete.

Stop the application with **Ctrl+C** when finished, then confirm both service ports were released:

```fish
lsof -nP -iTCP:3000 -iTCP:8080 -sTCP:LISTEN
```

No output means no listeners remain on those ports.

### 4. Commit the final state and clean up

**NTM sessions remain after tasks complete.** Idle agents and closed tasks do not automatically terminate the tmux session. Stopping `run.sh` stops the application services, while the agent session remains available for reviewing reports.

Check the repository status and commit the final Beads state only if it has pending changes. If the coordinator already committed it, skip the commit:

```fish
git status --short --branch
git add .beads/
git commit -m "chore: sync final closed beads state"
```

To request another feature, keep the session running and continue to Step 7. Detach with **Ctrl+b**, then **d**; you can return later. If you have finished with this team, explicitly stop it:

```fish
ntm list
ntm kill mini-hub-codex
```

Confirm if prompted. Killing the session leaves the repository, commits, and worktrees in place. Finish with `git status --short --branch` and `git log -3 --oneline` to record the final state.

Run `ntm list` again to confirm the target session is gone. Other sessions, if present, can remain running.

## Step 7: Request the next feature

Keep the existing team running. Open its terminals:

```fish
ntm attach mini-hub-codex
```

Select the coordinator (`cod_1`) and submit the behavior you want, for example:

> Add filtering so I can switch between all, active, and completed tasks. Show all tasks initially, and keep the selected filter when I add or toggle a task.

You do not need to supply task IDs, address workers, run `br` or `bv`, or tell the coordinator to continue after each completion report. The standing rules make each new feature request authorization to plan, delegate, review, merge locally, and verify. The coordinator asks only about a requirement it cannot reasonably resolve or an actual blocker. Remote pushes need separate authorization.

The coordinator performs the same delivery procedure for every feature:

1. Inspect the canonical root tracker and current Git state; define acceptance criteria and appropriately scoped tasks. Update the API contract first if needed.
2. Delegate relevant tasks through Agent Mail to the checked backend/frontend identities. Workers validate current assignments, receive current rules and contracts safely, and lease their directories before editing.
3. Handle worker questions and reports, review commits, request fixes when needed, and merge reviewed revisions.
4. Verify the integrated result on main, then close final verification and report behavior, tests, final commit, Git state, and any limits.
5. Release leases and wait for your next request, leaving the session available.

Implementation tasks can close before review, but final verification stays open until changes are reviewed, merged, and independently checked. The coordinator operates `br` for task state and consults `bv` for ready work. Those tools are the team's shared memory and planning aids; they are not extra steps for the human.

If you prefer the browser, `ntm web --project-dir (pwd)` serves the dashboard at <http://127.0.0.1:7337/> with Mail and Beads pages. Reuse an existing dashboard instead of starting a second one on the same port. HumanOverseer messages are another accepted request channel; browser submission itself still needs an end-to-end check in this environment. Direct input in the coordinator pane was exercised in the deletion run.

### Updating a team that was started in setup-only mode

Changing marching-orders.txt does not replace instructions already loaded into a running conversation. For an older team, give this standing instruction once in its coordinator pane:

> Reread the canonical root AGENTS.md. Replace the old setup-only restriction: fresh feature requests from me, in this prompt or through HumanOverseer Agent Mail, authorize the complete feature delivery procedure. Workers may act on your current-run assignments without another human kickoff. Apply current rules when assigning them. Report readiness and wait; do not create a feature or reopen historical tasks.

Future sessions use the updated startup prompts in Step 4. Do not restart healthy agents or overwrite worktrees just to change already-readable coordination instructions. Before later implementation, the coordinator ensures workers have the current rules and contract.

### Measure whether it saves human work

For the next feature, record whether one request reached a verified result without manual task creation, worker messaging, continuation nudges, or duplicate authorization. Record any human intervention and its cause. Passing a readiness check establishes that instructions were loaded; it does not establish that the next feature will complete autonomously.

Keep NTM auto-assignment and workflow experiments outside the normal path for now. Consider them when a concrete problem appears, such as repeated stalls, missed stage transitions, or a backlog too large for the current coordinator. The success measure is fewer human interventions, not the number of enabled integrations.

### Validation notes: mini-hub-codex-3

On 2026-12-29, after the startup recovery recorded in Step 6, the human sent one initial-build request through `ntm mail send` to coordinator WhiteHarbor. The tracker was empty. The coordinator accepted the request without another kickoff and created four tasks: backend, frontend, launcher, and final verification. PearlKnoll and RubyCrane implemented their assigned scopes; WhiteHarbor reviewed exact commits, merged them, assigned launcher integration, and independently verified the result on main.

All four tasks closed at final commit `88e590579dbe6ba7248cf410cdb0d99165e7ef6b`. Verification passed: five backend and two frontend component tests, fresh dependency installation, live API/CORS/static serving, port-conflict rejection, signal and child-exit cleanup, and real Chromium add/toggle/reload, offline recovery, and desktop/mobile checks. Tasks remain in memory and reset on API restart; Safari, Firefox, and assistive technologies were not tested.

After the build request, no human task creation, worker messaging, continuation nudge, duplicate authorization, or implementation fix was needed. The observing assistant only read this project's state and agent output; it sent no additional agent instructions. Startup prompt recovery and the user-authorized session recreation happened before the request and are recorded separately. All checkouts were clean, leases released, application services stopped, and the NTM session left running. No remote push occurred.

The final verification task `mini-hub-codex-3-nxg` records the evidence and limits. Temporary artifacts were saved under `/private/tmp/hub113-verification/` and `/private/tmp/mini-hub-codex-3-build-validation.json`; these paths are local evidence, not portable prerequisites. This validates one initial build from one request, not unattended recovery of in-flight work or every future feature.

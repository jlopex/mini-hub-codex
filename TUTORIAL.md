# Autonomous Hub-and-Spoke AI Coding Tutorial

Build a coordinated frontend and backend application with a Hub-and-Spoke team: one coordinator plans and reviews, while two workers implement the application in isolated Git worktrees.

| Setup | Tools |
| --- | --- |
| Orchestration | `ntm` + MCP Agent Mail |
| Task tracking and triage | `br` (Beads) + `bv` (Beads Viewer) |
| Environment | macOS + MacPorts + Fish shell + OpenAI Codex CLI |

| Pane | Role | Responsibilities | File lease |
| --- | --- | --- | --- |
| 1 | Hub / Coordinator | Plan, triage, delegate, review, and merge | As needed for coordination files |
| 2 | Spoke / Backend | Build the REST API in an isolated worktree | `backend/*` |
| 3 | Spoke / Frontend | Build the web UI in an isolated worktree | `frontend/*` |

## Contents

- [Prerequisites](#prerequisites)
- [Step 1: Initialize the project and API contract](#step-1-initialize-the-project-and-api-contract)
- [Step 2: Create the team rules](#step-2-create-the-team-rules)
- [Step 3: Build the task dependency graph](#step-3-build-the-task-dependency-graph)
- [Step 4: Spawn the team and record agent names](#step-4-spawn-the-team-and-record-agent-names)
- [Step 5: Hand control to the coordinator](#step-5-hand-control-to-the-coordinator)
- [Step 6: Monitor, verify, and run the application](#step-6-monitor-verify-and-run-the-application)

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

```fish
mkdir -p ~/mini-hub-codex; and cd ~/mini-hub-codex
git init
mkdir -p backend frontend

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
- **NEVER run bare `bv`** (it launches an interactive TUI that blocks the terminal). Always use `bv --robot-triage` or `bv --robot-next`.
- Use `MCP Agent Mail` or `ntm mail send mini-hub-codex --to <AgentName> "<msg>"` for all communication.

## Pane 1 Role (COORDINATOR / HUB)
1. **DO NOT write application code** (neither in `backend/` nor `frontend/`). Plan, delegate, review, and merge.
2. Run `bv --robot-triage` to inspect the task dependency graph.
3. Delegate Backend to Pane 2 and Frontend to Pane 3 using `ntm mail send mini-hub-codex --to <AgentName> "<instructions>"`.
4. Poll `check_inbox` or use `ntm --robot-attention` to wait for worker reports.
5. **Quality Gate before Merge:** Inspect worker branches before running `ntm worktrees merge` to verify compliance with `API_CONTRACT.md`.

## Pane 2 & Pane 3 Roles (WORKERS / SPOKES)
1. Check your inbox (`check_inbox`) and acquire a **file lease** in Agent Mail on your assigned folder (`backend/*` or `frontend/*`).
2. Never edit files outside your assigned directory or modify `API_CONTRACT.md`. Exception: when explicitly assigned the integration task, the Backend worker may create root-level `run.sh` after acquiring a file lease for it.
3. Test your code locally before closing your task.
4. Close your task via `br close <TASK_ID>` and notify the Coordinator via Agent Mail.
' > AGENTS.md

git add AGENTS.md
git commit -m "docs: add base Hub-and-Spoke protocol in AGENTS.md"
```

## Step 3: Build the task dependency graph

Create the three tasks and link the integration task so it stays blocked until both Backend and Frontend complete:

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
```

## Step 4: Spawn the team and record agent names

Launch 3 isolated Codex instances in separate Git worktrees:

```fish
ntm spawn mini-hub-codex --cod=3 --worktrees
```

> **Record the actual names:** Agent Mail names are generated during registration. `RoseGate`, `BrightSpire`, and `CloudyAspen` are examples; use the names printed in your terminal. The host terminal also has its own identity, such as `EmeraldCliff`.

| Registration output | Placeholder used below |
| --- | --- |
| Agent registered for pane 1 | `<HUB_NAME>` |
| Agent registered for pane 2 | `<BACKEND_NAME>` |
| Agent registered for pane 3 | `<FRONTEND_NAME>` |

## Step 5: Hand control to the coordinator

Send the orchestration prompt using the explicit `--to` flag and the exact Agent Mail names printed in Step 4:

```fish
ntm mail send mini-hub-codex --to <HUB_NAME> "You are <HUB_NAME> (Pane 1), the Coordinator (Hub) of this project. Read AGENTS.md and API_CONTRACT.md.
Orchestrate the full build of this application:
1. Run 'bv --robot-triage' to see unblocked tasks.
2. Assign the Backend task to '<BACKEND_NAME>' (Pane 2) and the Frontend task to '<FRONTEND_NAME>' (Pane 3) using 'ntm mail send mini-hub-codex --to <AgentName> \"<message>\"', reminding them to acquire file leases on their directories in Agent Mail.
3. Monitor their progress via your inbox. Once both close their tasks in 'br' and notify you, review their changes and merge their worktrees into main.
4. Verify via 'bv --robot-triage' that the integration task is now unblocked, assign it to '<BACKEND_NAME>' with explicit permission and a file lease to create root-level 'run.sh' and test the endpoints with curl, and merge it upon completion.
5. Notify me once everything is merged and verified on main."
```

## Step 6: Monitor, verify, and run the application

### 1. Monitor live activity

```fish
ntm dashboard mini-hub-codex
```

Press `q` to exit the dashboard. To inspect live panes, run `ntm attach mini-hub-codex`; detach from tmux with **Ctrl+b**, then **d**, to leave the agents running.

### 2. Verify completion

When `ntm dashboard` shows all workers as idle, verify that the work is finished and merged into `main`. Idle status alone does not confirm completion:

```fish
# 1. Check your host inbox for the Coordinator's final report
ntm mail inbox mini-hub-codex

# 2. Confirm all 3 tasks are marked 'closed'
br list

# 3. Confirm all code and run.sh exist on main
ls -la backend/ frontend/ run.sh
```

> **Merge checkpoint:** If tasks are closed in worktrees but changes are missing from `main`, inspect `ntm worktrees status mini-hub-codex`. Review the changes against [API_CONTRACT.md](API_CONTRACT.md) before merging.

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

Stop the application with **Ctrl+C** when finished.

### 4. Commit the final state and clean up

Commit the final Beads state if `.beads/` has pending changes, then stop the team session:

```fish
git add .beads/
git commit -m "chore: sync final closed beads state"
ntm kill mini-hub-codex
```

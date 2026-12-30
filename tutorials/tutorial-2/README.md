# Tutorial 2: Team roles through native personas

Assumes NTM, Codex, `br`, `bv`, and Agent Mail are already configured and Agent Mail is running. Run these blocks in the same **Fish** terminal. Use a new project name and stop if a command fails.

## 1. Create the project

Create a new project alongside the `mini-hub-codex` reference repository. From the reference repository:

```fish
mkdir ../tutorial-2-app
cd ../tutorial-2-app
```

Run the remaining commands in that new directory. Its name becomes the session name. Generated application code and runtime state belong there, outside this tutorial repository.

```fish
git init -b main
mkdir backend frontend

cp ../mini-hub-codex/tutorials/tutorial-2/templates/AGENTS.md AGENTS.md
printf '%s\n' '.ntm/*' '!.ntm/personas.toml' 'node_modules/' '.DS_Store' > .gitignore
printf '%s\n' '# API contract' '' 'The coordinator defines endpoints and shared types before implementation.' > API_CONTRACT.md

br init
```

`AGENTS.md` contains the complete operating rules, including leases, task management, review, and merging. No tutorial file is required in the new project. Leave the tracker empty; the coordinator creates tasks when you request work.

## 2. Define the reusable team

Create `.ntm/personas.toml`. Each persona selects a role; the `web-team` profile set groups them in coordinator/backend/frontend order. All three use Codex with its configured default model.

```fish
mkdir -p .ntm
printf '%s\n' '[[personas]]
name = "coordinator"
agent_type = "codex"
system_prompt = "You are the coordinator. Read AGENTS.md and API_CONTRACT.md from the canonical root supplied at startup. Keep your NTM-assigned identity. Discover and validate recipients with ntm mapping for the supplied session. Report readiness and wait for a fresh human feature request here or through HumanOverseer Agent Mail. Then manage planning, delegation, review, local merges, and verification under AGENTS.md. Do not write application code. Leave the session running."

[[personas]]
name = "backend"
agent_type = "codex"
system_prompt = "You are the backend worker. Read AGENTS.md and API_CONTRACT.md from the canonical root supplied at startup. Keep your NTM-assigned identity. Refresh the supplied session mapping, validate identities, identify the coordinator, and report readiness through MCP Agent Mail. Wait for a current-run coordinator assignment. Your implementation scope is backend/*; follow the task, lease, test, commit, and reporting rules in AGENTS.md."

[[personas]]
name = "frontend"
agent_type = "codex"
system_prompt = "You are the frontend worker. Read AGENTS.md and API_CONTRACT.md from the canonical root supplied at startup. Keep your NTM-assigned identity. Refresh the supplied session mapping, validate identities, identify the coordinator, and report readiness through MCP Agent Mail. Wait for a current-run coordinator assignment. Your implementation scope is frontend/*; follow the task, lease, test, commit, and reporting rules in AGENTS.md."

[[persona_sets]]
name = "web-team"
personas = ["coordinator", "backend", "frontend"]
' > .ntm/personas.toml

ntm personas resolve coordinator backend frontend --json
git add AGENTS.md API_CONTRACT.md .gitignore .beads/
git add -f .ntm/personas.toml
git commit -m "chore: initialize three-role agent team"
```

The resolve output should contain three agents with `agent_type: cod`, in that order. The persona file is tracked; generated NTM state stays ignored. Persona names describe roles; Agent Mail identities remain assigned by NTM.

## 3. Spawn the team with one command

**Compatibility requirement:** a custom NTM `agents.codex` command template must use `.SystemPromptFile` to deliver the persona instructions to Codex. The local test initially failed this requirement. If NTM rejects the template during preflight, stop here; correcting the trusted launch configuration is a separate environment task, not part of this project setup.

```fish
ntm spawn (basename "$PWD") --profile-set=web-team --worktrees \
  --prompt="Session: $(basename "$PWD"). Canonical root: $PWD. Read its AGENTS.md and API_CONTRACT.md. Follow your assigned persona, report readiness, then wait. Do not begin implementation until a fresh human feature request or a current-run coordinator assignment authorizes it." \
  --no-recovery --no-cass-context --verify-boot --safety
```

Continue only after the spawn command succeeds:

```fish
ntm list --json
ntm mapping --session (basename "$PWD") --json
tmux display-message -p -t "$(basename "$PWD"):0.0" '#{pane_current_path}'
```

The profile set supplies the agent types, count, and roles; no separate `--cod=3`, marching-orders file, or per-pane role messages are needed. The shared prompt supplies the current project/session and starts the readiness conversation.

Confirm the reported working directory matches your current directory (`$PWD`), the launch output associates all three personas with distinct Codex panes, and the identity checks in `AGENTS.md` pass. NTM still resolves session names through its existing project configuration; running from a directory does not override that configuration. Keep automatic task assignment disabled for this coordinator-led setup.

The final command checks the actual directory of control pane 0. Its output must also match `$PWD`: an existing tmux server can leave that shell in an old or deleted directory even when the agents are in correct worktrees. If needed, enter the control pane and run `cd /absolute/path/to/your/project`, then repeat the check. NTM merges can be blocked or resolve an unintended target when the control pane points elsewhere.

## 4. Confirm readiness

```fish
ntm attach (basename "$PWD")
```

Confirm that each agent acknowledges its persona and the coordinator receives both workers' readiness reports. `--verify-boot` confirms process startup, not role acknowledgment. Stop here if the roles or reports do not match; the Agent Mail name alone does not establish a role.

To leave this view safely: **Ctrl+b**, release both keys, then **d**. The agents keep running.

The team is ready. Give your feature request only to the coordinator; it manages the tasks and workers. No implementation starts until you send that request.

## 5. Send the coordinator a request

From a normal terminal in your project directory, refresh the mapping:

```fish
ntm mapping --session (basename "$PWD") --json
```

Find the generated Agent Mail name for the coordinator persona confirmed in Step 4. Replace `<COORDINATOR_NAME>` below with that current name:

```fish
ntm mail send (basename "$PWD") --to '<COORDINATOR_NAME>' --subject 'Readiness check' \
  'Confirm your coordinator role and whether both workers are ready. Reply in this thread. Do not create tasks or start implementation.'
```

Confirm the coordinator replies. To request an actual build afterward:

```fish
ntm mail send (basename "$PWD") --to '<COORDINATOR_NAME>' --subject 'Initial build' \
  'Build a minimal task manager with add, list, and complete actions. Define the API contract, create the required tasks, coordinate backend and frontend, review and merge their changes, and verify the integrated application. Report the result and leave the session running.'
```

This sends your request as HumanOverseer. The coordinator handles task creation and worker assignments. Use the same command with a message such as `Report progress and blockers.` for a status request.

See [validation results and limits](VALIDATION.md) for the tested setup and notes-app delivery.

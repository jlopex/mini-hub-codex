# Tutorial 3: One architect with temporary implementation subagents

Use one Codex session as the main conversation. The principal agent owns requirements, architecture, delegation, review, and integrated verification. It creates backend and frontend subagents for bounded assignments and ends those assignments after reviewing the results. Explicit thread closure depends on the client tools available.

The initial single-repository version completed one local notes-app run. The current guide uses three independent repositories; feature execution with this layout is still pending. See [validation results and limits](VALIDATION.md) for the evidence and untested cases.

## Repository layout

```text
tutorial-3-app/
  .git/                       # Coordination repository
  .gitignore                  # Excludes /backend/ and /frontend/
  AGENTS.md
  PLAN.md                     # One active feature
  docs/plans/                 # Archived plans
  backend/
    .git/                     # Independent backend repository
    .gitignore
    AGENTS.md
  frontend/
    .git/                     # Independent frontend repository
    .gitignore
    AGENTS.md
```

The root repository tracks coordination documents and shared integration/launch instructions. Backend and frontend track their own implementation files. These are ordinary nested checkouts, not submodules; cloning the root does not fetch either implementation repository.

## The workflow

The principal decomposes a high-level request into a small task graph. Tasks can be backend-oriented, frontend-oriented, or principal-owned review/integration work, with dependencies only where one task needs another's accepted result. There is no fixed number of tasks per role.

For example, a notes feature might produce:

| ID | Task | Owner | Depends on |
| --- | --- | --- | --- |
| B1 | Persistent notes CRUD, tests, and generated OpenAPI | Backend subagent | None |
| F1 | Notes layout and local interaction states | Frontend subagent | None |
| C1 | Review backend behavior and generated contract | Principal | B1 |
| F2 | Connect the UI to the accepted notes API | Frontend subagent | F1, C1 |
| V1 | Review frontend and verify integrated behavior | Principal | F2 |

F1 can be scheduled before B1 or between B1 and C1, as long as it does not assume an unapproved API. F2 needs the accepted contract. Backend and frontend roles alone do not imply a dependency.

The common API-dependent path is:

```text
Human feature request
        |
Principal: requirements, architecture, task graph, acceptance criteria
        |
Temporary backend subagent: implementation, tests, generated OpenAPI
        |
Principal: review backend and validate the generated contract
        |
Temporary frontend subagent: implementation against that contract
        |
Principal: review, integration checks, final report
```

For multi-task work, the principal keeps a concise root `PLAN.md` for one active feature, with decisions and a task table: ID, scope, owner role, dependencies, acceptance checks, and status. An existing project tracker can serve the same purpose. No tracker service is required. Tasks become ready when their dependencies have been reviewed and accepted; a worker completion report alone does not unblock downstream work. Completed plans move into project history as described in Step 6.

The principal gives each subagent an explicit assignment with its task ID, relevant context, prerequisite artifacts, and permitted files. Frontend API integration receives both the reviewed OpenAPI contract and functional requirements: screens, interactions, loading states, errors, and acceptance criteria. OpenAPI describes the API; it does not specify the complete user experience.

Implementation tasks run sequentially in this baseline, even when they are independent. The workspace holds one checkout of each repository, and the principal waits for the active writer before editing or starting another writer. No additional worktrees are required for this sequence. A later parallel experiment would need disjoint write scopes or isolated worktrees, plus an integration procedure.

For a frontend-only change, delegate directly to frontend. For a small correction, the principal may implement it directly. Creating subagents for every request is not a goal.

## Branches and merges

The principal owns branch preparation, reviewed commits, and local merges. The coordination repository stays on `main`. Each affected implementation repository uses one feature branch shared by its sequential task assignments:

| Repository | Example branch | Who manages Git changes |
| --- | --- | --- |
| Coordination root | `main` | Principal |
| Backend | `feature/note-search` | Principal |
| Frontend | `feature/note-search` | Principal |

Workers implement and test on the assigned branch. They report their changes without staging, committing, switching branches, merging, or pushing. Their area AGENTS.md files point to this ownership rule; the complete procedure lives in the root template.

The principal reviews changes, commits accepted work when authorized, and verifies the feature-branch combination. It records reviewed source and target commits, requires clean checkouts, and rechecks revisions before merging. Local merges into implementation `main` are fast-forward-only by default; a changed target or conflict requires reconciliation and renewed review/checks on the feature branch first. The principal merges backend and then frontend when both changed, checks the resulting `main` combination, and archives the final revisions in the plan.

A feature request authorizes these local Git actions unless the human says otherwise. Existing unrelated changes and explicit no-commit instructions must be preserved; remote pushes or remote PR merges require explicit authorization. A partial merge leaves the feature open with its actual state recorded.

## 1. Create a separate project

Assumes Codex is installed, authenticated, and supports subagents. These commands use **Fish**. Start in the `mini-hub-codex` reference repository, use a fresh directory name, and stop if a command fails.

```fish
mkdir ../tutorial-3-app; and cd ../tutorial-3-app
git init -b main
mkdir backend frontend
git -C backend init -b main
git -C frontend init -b main
cp ../mini-hub-codex/tutorials/tutorial-3/templates/AGENTS.md AGENTS.md
cp ../mini-hub-codex/tutorials/tutorial-3/templates/backend/AGENTS.md backend/AGENTS.md
cp ../mini-hub-codex/tutorials/tutorial-3/templates/frontend/AGENTS.md frontend/AGENTS.md
printf '%s\n' '/backend/' '/frontend/' '.DS_Store' > .gitignore
printf '%s\n' 'node_modules/' '.venv/' '__pycache__/' '*.pyc' '.DS_Store' > backend/.gitignore
printf '%s\n' 'node_modules/' 'dist/' '.DS_Store' > frontend/.gitignore
git add AGENTS.md .gitignore
git commit -m "chore: initialize architect and subagent workflow"
git -C backend add AGENTS.md .gitignore
git -C backend commit -m "chore: initialize backend repository rules"
git -C frontend add AGENTS.md .gitignore
git -C frontend commit -m "chore: initialize frontend repository rules"
```

Confirm three distinct Git roots and root-level exclusions:

```fish
git rev-parse --show-toplevel
git -C backend rev-parse --show-toplevel
git -C frontend rev-parse --show-toplevel
git check-ignore backend/ frontend/
```

Generated application code and state stay in this sibling project. Do not copy the existing NTM team protocol: [this approach's AGENTS.md](templates/AGENTS.md) defines a different workflow.

For existing services, clone their repositories into `backend/` and `frontend/` instead of initializing new ones. Preserve their existing instructions and conventions when incorporating this workflow. Always run Git commands in the intended repository, for example `git -C backend status`; root Git does not track changes in ignored implementation checkouts.

The baseline uses Codex's native subagents. NTM, Agent Mail, BR/BV, persona configuration, and a manually maintained `API_CONTRACT.md` are not required. The initial workflow lives in the project's root `AGENTS.md`.

The three instruction files have distinct responsibilities:

| File | Responsibility |
| --- | --- |
| `AGENTS.md` | Architecture, task planning, delegation, review, integration, and plan history |
| `backend/AGENTS.md` | Backend implementation, persistence, API/OpenAPI conventions, and backend checks |
| `frontend/AGENTS.md` | UI conventions, contract consumption, accessibility, and frontend checks |

The implementation templates are framework-neutral. As the principal establishes the stack, it records project-specific structure and verified commands there. Each assignment identifies its target repository, branch, starting revision/dirty state, and allowed files, and supplies absolute paths to both the coordination rules and implementation repository rules. Do not assume instruction inheritance across repository boundaries. Rules explain how to work; the current assignment defines what to implement and which files may change.

## 2. Start the principal and confirm the workflow

From the generated project:

```fish
codex
```

Send this readiness request in the Codex conversation:

> Read the root AGENTS.md and the backend/frontend AGENTS.md files. Confirm that you are the principal architect. Explain task decomposition, dependencies, readiness, and worker instructions. Confirm that coordination stays on main, implementation uses assigned feature branches, and you own commits and merges. Do not create subagents, change branches, or implement anything yet.

Check that the reply distinguishes independent tasks from API-dependent integration. New API integration must wait for backend/contract acceptance, but independent UI work need not. The principal owns scheduling and final verification.

Current Codex documentation describes explicit requests or applicable `AGENTS.md` instructions as triggers for delegation. In Codex CLI, `/subagents` lets you inspect and switch between agent threads; the natural-language assignment requests their creation. If subagent tools are unavailable, stop and resolve client availability separately rather than silently treating a role change in the main conversation as delegation. See the [official subagent guide](https://learn.chatgpt.com/docs/agent-configuration/subagents?surface=cli).

## 3. Give one feature request

For example:

> Build a local notes application with persistent storage. Users can create, list, edit, and delete notes with a title and body. Follow AGENTS.md: design the solution, create a small task plan with explicit dependencies, and delegate bounded implementation tasks to temporary backend or frontend subagents. Review the backend and generated OpenAPI before frontend API integration; schedule independent UI work where appropriate. Verify the integrated application and provide a local start command. Do not push remotely.

The principal resolves routine implementation choices, gives a short plan, and manages the handoffs. It asks about requirements it cannot reasonably resolve or actual blockers; ordinary worker completion does not require another human kickoff.

## 4. Use the generated API contract

Choose a backend framework or established project mechanism that generates OpenAPI from the implementation. Do not manually write a second endpoint specification.

The backend assignment must include a reproducible way to obtain `openapi.json`. The generated project's default snapshot location is `backend/openapi.json`; an existing project may use its established location. The worker documents the actual export command or endpoint and tests the implemented behavior.

The principal then:

1. Checks the backend against the requested behavior, including errors, validation, and persistence where relevant.
2. Regenerates the schema and reviews the paths, operations, request/response schemas, status codes, and authentication information where applicable.
3. Identifies the exact reviewed snapshot by backend repository, branch, path and content hash, plus the backend commit and dirty state. If implementation changes are uncommitted, record that fact; the commit alone does not identify them.
4. Gives that snapshot and the UI requirements to the frontend worker. Generated client code or types are optional and follow the project's tooling.

This snapshot is a reproducible export of the backend, not an independently authored contract. A schema that parses is insufficient evidence that the implementation is correct.

If the frontend identifies an API gap, it reports it to the principal. The principal owns the decision, updates the task dependencies, arranges any backend correction, regenerates and reviews the contract, and tells the frontend which version to use. Affected tasks stay blocked until their prerequisites are accepted. Avoid concurrent edits or silently changing the API underneath an active frontend assignment.

## 5. Verify the result and end the assignments

The principal reviews both workers' actual changes and independently verifies the integrated application: appropriate tests, fresh setup/start instructions, live API and UI behavior, and relevant failure paths. Exercise browser behavior when tooling is available; report any verification limits.

Worker completion is a handoff for review, not feature acceptance. The principal requests corrections when needed, ends each temporary assignment after accepting its scoped work, and retains the decisions in the main conversation. If the client exposes a thread-close operation, use it; otherwise leave completed workers idle and report the limit. Neither ending an assignment nor closing a thread implies immediate deletion of its history.

The final report covers behavior, changed files by repository, checks run, contract snapshot, Git state for all three repositories, and remaining limits. Record which backend/frontend revisions were verified together, including dirty state and the contract hash for uncommitted changes. Review and commits are per repository; there is no atomic cross-repository commit. The principal stays available for the next request.

For the first experiment, record elapsed time, token/cost data when available, defects, and human interventions in a validation report. Compare equivalent work from the same starting revision and with the same acceptance criteria before claiming an advantage over a single implementing agent or the persistent NTM team.

## 6. Archive the completed feature plan

After final acceptance, the principal adds the completion date, outcome, final task statuses, decisions, checks/results, contract references, relevant commit when available, and verification limits to `PLAN.md`. It then moves the file into `docs/plans/`, using a dated feature name:

```text
tutorial-3-app/
  AGENTS.md
  backend/AGENTS.md
  frontend/AGENTS.md
  PLAN.md                       # Present only while a feature is active
  docs/plans/
    2026-12-30-notes-crud.md     # Example: completed feature and its evidence
```

The date is the actual completion date. If a filename already exists, use a unique suffix. Preserve task IDs and the recorded evidence; do not replace the plan with only a short summary. Blocked or partially verified work stays active rather than being archived as completed.

The principal includes the archive path in its final report. The next feature gets a fresh `PLAN.md`; an existing unfinished plan must be reconciled before replacing it. Keep archived plans in the generated project's version control under its normal commit policy. These plans stay outside this tutorial repository, alongside the generated application they describe.

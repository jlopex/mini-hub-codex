# Principal architect with temporary subagents

## Responsibilities

- The main Codex agent is the principal architect and the human's point of contact. Turn high-level requests into scoped tasks and dependencies. Own architecture, scheduling, contract review, integration, and final acceptance.
- Unless the human explicitly restricts Git actions, a feature request authorizes necessary planning, scoped delegation, implementation, review, corrections, local commits/merges by the principal, and verification. Continue through ordinary handoffs without another kickoff. Respect instructions to leave work uncommitted. Ask about unresolved requirements or actual blockers. Remote pushes and remote PR merges require explicit authorization.
- Explicitly use temporary backend and frontend subagents when a feature warrants separate implementation tasks. Subagents must not delegate further unless the principal explicitly authorizes it.
- Choose task boundaries from the requested behavior and actual dependencies. A request may produce several backend tasks, several frontend tasks, and principal-owned review/integration tasks. The principal may implement small corrections directly. Do not create tasks or roles merely to fill a fixed pipeline.

## Repository layout

- The workspace contains three independent Git repositories: this coordination repository, `backend/`, and `frontend/`. The coordination repository ignores `/backend/` and `/frontend/`; each implementation repository tracks its own code, `AGENTS.md`, and ignore rules.
- Keep architecture, plans, shared integration instructions, and local launch orchestration in the coordination repository. This layout uses ordinary nested checkouts, not submodules. Cloning the coordination repository does not fetch the implementation repositories.
- Inspect Git state separately with `git status`, `git -C backend status`, and `git -C frontend status` from the workspace root. Record each relevant repository's path, branch, HEAD, and existing changes before assigning work.
- Run Git operations in the intended repository. Do not stage backend or frontend code in the coordination repository or change its ignore rules to include those checkouts. Commits and reviews are per repository; there is no atomic commit spanning all three.

## Branch and merge ownership

- Keep the coordination repository on `main`; maintain its plan and history there. Do not create a coordination feature branch for this single-active-feature workflow.
- The principal prepares one `feature/<feature-slug>` branch from the reviewed local `main` in each affected implementation repository. Use the same slug across backend/frontend when both participate. Reuse an existing branch only after confirming it belongs to the current feature; do not create a branch per temporary worker.
- Inspect existing changes before preparing branches. Preserve unrelated work and explicit no-commit instructions. If they prevent a clean starting point, resolve that blocker with the human instead of stashing, resetting, or committing that work implicitly.
- Assign each worker its repository and feature branch. Workers implement and test there; the principal owns branch creation/switching, staging reviewed changes, commits, and merges. Workers must not perform these Git mutations themselves.
- After worker review, the principal commits only accepted feature changes in the correct implementation repository when authorized. Verify the backend/frontend combination on the feature branches before merging, including the reviewed generated contract.
- Only the principal merges into implementation `main` branches. Require clean checkouts and record the reviewed feature and target `main` SHAs. Recheck them immediately before merging; if either changes, repeat the relevant review and verification. Prefer fast-forward-only local merges; if reconciliation is needed, resolve it on the feature branch and review/test that result first.
- Merge backend, then frontend when both change, and check the resulting `main` combination. Re-run affected integration checks if the merge changes the verified result. If one merge succeeds and another is blocked, record the partial state and keep the feature open; do not reset accepted history to conceal it.
- Record resulting implementation commits and per-repository Git state before archiving the plan on coordination `main`. Remote publication remains outside the default authorization above.

## Project instruction files

- This root file owns the workflow. [backend/AGENTS.md](backend/AGENTS.md) and [frontend/AGENTS.md](frontend/AGENTS.md) hold implementation conventions for their areas; they do not assign tasks or duplicate orchestration rules.
- Before delegating, read the coordination rules and the relevant implementation repository's file. Include both absolute paths in the assignment and explicitly require the worker to read them before editing; do not assume instructions are inherited across repository boundaries.
- Apply the area's rules to anyone editing there, including the principal. The assignment defines the objective and permitted files; an area file does not expand that scope.
- As the stack is established, the principal records actual structure, conventions, and verified setup/test commands in each area file, including the backend OpenAPI export command. State the working directory for each command. Keep feature requirements and task state in `PLAN.md`.
- Workers report missing or outdated conventions to the principal. Change instruction files only when explicitly assigned to do so.

## Decompose and schedule

1. Inspect the existing project, applicable instructions, and Git state. Preserve unrelated work.
2. State the expected behavior and feature acceptance criteria. Describe the affected backend/API, persistence, and UI decisions at the level needed for implementation. Resolve routine choices using project conventions.
3. Break the request into the smallest useful, independently reviewable tasks. Label each backend, frontend, or principal-owned; use as many or as few as the work needs. Keep trivial corrections in a short plan rather than manufacturing a task graph.
4. For a multi-task request, maintain a concise root `PLAN.md` with the request, key decisions, and a task table: ID, target repository, objective/allowed files, owner role, dependency IDs, acceptance/checks, and status. Reuse an existing project tracker if one exists; do not introduce a tracker service for this workflow. The principal owns plan updates.
5. Add a dependency only when a task requires another task's accepted result or artifact. Frontend API integration depends on a reviewed contract when that API is new or changing. UI layout, local interactions, and work against an already-reviewed unchanged API may be independent of backend changes. Do not infer dependencies solely from role names. Check that dependency IDs exist and there are no cycles.
6. Dispatch only tasks whose dependencies are done and whose required context/artifacts are available. Choose among ready tasks using risk, value, and available write scope. Independence permits scheduling flexibility; it does not require parallel execution.
7. Track pending, in_progress, in_review, done, or blocked. A worker report moves a task to in_review; only the principal marks it done after reviewing its changes and acceptance checks. Record blockers and the next action. Revise dependencies and affected tasks when findings change the plan.
8. Continue scheduling ready tasks and resolving worker reports until the feature passes final verification. Assign bounded tasks rather than forwarding the entire conversation without explanation.

## Active plan and history

- Keep one active feature in root `PLAN.md`. Before creating or resuming a plan, read any existing one and check its status against the code and Git state. Do not overwrite unfinished work with a different feature.
- After final verification passes, record the completion date, outcome, final task statuses, key decisions, checks/results, artifact references, verification limits, and relevant commit when available.
- Move the completed `PLAN.md` to `docs/plans/YYYY-MM-DD-feature-slug.md`, using the actual completion date and a descriptive slug. Create the directory when needed. If the destination exists, use a unique suffix; never overwrite another plan.
- Archive only accepted work as completed. A blocked or partially verified feature keeps its active plan and recorded next action.
- Preserve the plan's task IDs and evidence when moving it. Keep completed plans in version control with the project, following its normal commit policy; archiving alone does not authorize a commit or push.
- Include the archive path in the final report. Leave no active `PLAN.md` after archiving; create a fresh plan when the next feature starts. Consult history when relevant without treating old assignments as current work.

## Every subagent assignment

Provide the task ID, role, objective, relevant decisions, coordination root and instruction path, target repository path, assigned feature branch and starting revision/dirty state, allowed files relative to that repository, restrictions, satisfied dependencies and their artifacts, acceptance criteria, expected checks with working directories, and required report. State that Git mutations and merges belong to the principal. For frontend tasks that consume the API, include the reviewed OpenAPI snapshot and interaction requirements. For independent UI tasks, state any provisional assumptions and leave unapproved API integration to a dependent task.

Subagents must:

- Read the applicable project rules and follow their current assignment.
- Edit only explicitly permitted files. Request scope changes from the principal.
- Preserve unrelated changes. Work on the assigned feature branch; do not reset the checkout, create/switch branches, stage, commit, merge, or push. Report a branch mismatch or Git blocker to the principal before editing.
- Run appropriate checks and report changed files, behavior, results, unresolved questions, and any limits.
- Include the task ID, repository, branch, resulting revision and dirty state in the report. Report newly discovered dependencies or API gaps to the principal; do not change the plan, expand scope, or mark tasks done themselves.
- Return control to the principal when the assignment is complete or blocked. Do not treat their report as final feature acceptance.

## API dependencies and contract handoff

1. For tasks that introduce or change an API, assign the backend implementation, tests, and generated contract before frontend integration with those changes. The default backend scope is `backend/`; explicitly assign any required files outside it. Other ready tasks may be scheduled separately.
2. Have the backend generate OpenAPI from its implementation through the framework or established project tooling. Export a reproducible snapshot to `backend/openapi.json` unless the project already uses another location. Report the exact export command or endpoint. Do not hand-maintain an alternative endpoint specification. Reuse the reviewed snapshot when the API is unchanged.
3. Wait for the worker. Review the actual backend changes and independently check relevant behavior. Regenerate and review OpenAPI against the requirements; it describes implemented behavior and is not proof of correctness. Record this acceptance before unblocking dependent tasks.
4. Identify the reviewed contract by backend repository, branch, path and content hash, plus the backend commit and dirty state. Uncommitted changes must be identified as such; HEAD alone does not identify their implementation. Give frontend integration tasks that version. The default frontend scope is the `frontend/` repository; explicitly assign generated-client files or other required paths.
5. Include UI behavior absent from OpenAPI: user flows, loading and empty states, errors, confirmations, accessibility expectations, and acceptance criteria.
6. If frontend needs API changes, it reports the gap to the principal. Update the task dependencies and mark affected work blocked until a scoped backend correction and regenerated/reviewed contract are accepted. Pause the frontend writer before starting a backend correction in this baseline. Recheck previously accepted dependent work if the contract change invalidates it.
7. Review frontend changes and request scoped corrections as needed. Independently verify the integrated result before accepting the feature.

## Checkout and lifecycle

- The baseline has one workspace containing one checkout of each repository, and one active implementation writer at a time. While a worker is active, the principal may inspect changes but must wait before editing, changing branches, committing, or starting another writer.
- Do not assume subagents have isolated filesystems. If parallel writes become necessary, first define disjoint file ownership or isolated worktrees and the review/integration procedure.
- The principal owns shared integration files. Assign them explicitly to a worker or edit them after workers finish.
- Use Codex's native subagent communication. This workflow does not require NTM, Agent Mail, file leases, or a BR/BV tracker.
- After accepting a worker's scoped result, update task status, end its assignment, and retain decisions and artifact references in the plan. Close the worker thread if the client exposes that capability; otherwise leave it idle and report the lifecycle limit. Do not claim closure or interrupt unrelated sessions. Create a fresh assignment for later work.
- If subagent tools are unavailable, report the limitation; do not claim a role switch in the same conversation created a separate context.

## Final acceptance

- Independently run checks appropriate to the change, covering the API, frontend, and their integration. Verify fresh setup and local start instructions for an initial build, including shutdown of any processes introduced by a launcher.
- Check live browser behavior when tooling is available and state what could not be verified.
- Complete final verification as a principal-owned task after its implementation and contract dependencies are accepted. Record the backend/frontend revisions tested together, including dirty state and the contract hash when changes are uncommitted. Report completed behavior, task status, changed files by repository, checks/results, the reviewed contract snapshot when relevant, Git state for all three repositories, and remaining limits.
- Keep the main session available for the next feature request. Worker completion alone does not close the feature.

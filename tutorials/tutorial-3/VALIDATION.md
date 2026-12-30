# Tutorial 3 validation

Status: one local end-to-end notes-app run completed on 2026-12-30 with the original single-repository layout. The example was subsequently converted to three repositories. A feature run with the current layout remains pending. These results do not establish greater efficiency than the other approaches.

## Environment and execution

- Codex CLI 0.178.0; no model override was supplied. Exact model identity and total workflow cost were not captured.
- Separate sibling project: `tutorial-3-app`. Initial scaffold commit `ef3358b`; workflow clarification committed as `5e7e41b` before implementation. Application changes remain uncommitted; nothing was pushed.
- One principal thread: `01a2c5ce-602d-7701-8dbd-9c6ce2776a59`.
- Readiness ran through `codex exec`; the feature request resumed that same conversation through `codex exec resume`. The interactive CLI and `/subagents` navigation were not exercised.
- Workspace-write sandbox with automatic approval review. No NTM session, Agent Mail messaging, BR/BV tracker, additional persona configuration, or global configuration change was used for this run.

The principal read the copied root AGENTS.md and confirmed decomposition, dependencies, reviewed contract handoffs, and a single active implementation writer. Native subagent tools were available. No close-thread tool was exposed, so the template was clarified before the feature request: end accepted assignments, close threads only when supported, otherwise report that completed workers remain idle.

## Request and task flow

The request was to build local title/body notes CRUD with persistent storage, clear UI states, generated OpenAPI, and a simple start command. The principal selected FastAPI, SQLite, and a same-origin vanilla JavaScript frontend.

The principal created root `PLAN.md` with explicit scopes, dependencies, checks, and status:

| Task | Owner | Dependencies | Result |
| --- | --- | --- | --- |
| B1: API, persistence, tests, generated contract | Backend subagent | None | Reviewed and accepted |
| R1: Backend and contract review | Principal | B1 | Accepted before frontend assignment |
| F1: Notes UI and API integration | Frontend subagent | R1 | Reviewed and accepted |
| V1: Launcher, documentation, integrated verification, archival | Principal | R1, F1 | Accepted |

Two native `spawn_agent` events were recorded. The backend worker was `01a2c5cf-cd00-75a2-ac30-87af5e3d4d0e`; frontend was `01a2c5d1-6969-78e3-b0bc-87775662186f`. Frontend was launched after backend and contract acceptance. Independent UI tasks were not tested in this run.

Generated contract: `backend/openapi.json`, exported with `backend/.venv/bin/python -m backend.export_openapi`. Reviewed SHA-256: `e997b3c8621e99cd9bdb337072ca3f7f07c60391ad61069994e9c5bdd2288721`.

## Verification and history

The principal recorded these results:

- Three backend tests passed, covering CRUD, validation, missing notes, persistence, and framework contract generation.
- JavaScript syntax and Git whitespace checks passed.
- Live API CRUD and persistence after a full server process restart passed.
- Headless Chrome 159 checked UI create/edit/delete, safe text display, empty state, save-error draft preservation, delete cancellation/confirmation, failed-load retry, and narrow-screen overflow.
- Fresh setup in a clean temporary directory installed pinned dependencies into a new virtual environment, started successfully, served requests, and shut down with its port closed.

All four tasks were marked done. The complete plan, including decisions and verification evidence, is archived at `docs/plans/2026-12-30-local-notes.md`. No active root `PLAN.md` remains. Assignment completion and idle workers were reported accurately; explicit thread closure was unavailable.

The observing assistant independently checked that the project rules matched the template, the contract hash matched the report, the archived plan existed with all tasks done, application changes were uncommitted, and no listeners remained on verification ports 18973/18974.

## Interventions and limits

The operator created the scaffold, ran readiness, clarified the unavailable close-thread operation in the template, and sent one feature request. After that request, no implementation nudges, worker instructions, task edits, or application fixes were supplied by the observer.

Dependency downloads and local server binding required approved sandbox escalations. Port 8765 was already occupied by the existing Agent Mail service; the principal used 18973/18974 without stopping its owner. Missing `rg` was handled with available file tools. These were environment conditions, not changes to the agent architecture.

Browser checks were automated and headless. Manual visual review, screen-reader use, and other browsers were not tested. No API-change correction loop, simultaneous writers, interrupted-session recovery, or second-feature archival cycle was exercised. A fair efficiency comparison still needs equivalent tasks, starting state, model settings, acceptance checks, and repeated runs.

Raw CLI events and local evidence metadata were saved at `/private/tmp/tutorial3-validation-9m5r8mrp/`. This is ephemeral local evidence, not a portable prerequisite. Generated code, contract snapshots, and project plans remain outside this tutorial repository.

## Area instruction files

After the initial run, the templates and setup guide were extended with `backend/AGENTS.md` and `frontend/AGENTS.md`. Root rules retain orchestration; area files hold implementation guidance. The test project now contains all three files, with its framework, structure, and verified commands recorded in the area files. Links, setup syntax, template-copy paths, and agreement between the root template and project rules were checked. No feature execution with the three-file instruction layout has been performed yet; the initial run above used root instructions only.

## Three-repository setup

The example was then converted to independent coordination, backend, and frontend repositories. Root `.gitignore` excludes `/backend/` and `/frontend/`. The backend and frontend have their own ignore rules and initial commits containing only their AGENTS.md and .gitignore files:

| Repository | HEAD after conversion | Implementation state |
| --- | --- | --- |
| Coordination root | `5e7e41b` | Existing history preserved; coordination changes uncommitted |
| Backend | `7804dd1` | Application code uncommitted |
| Frontend | `c1946a3` | Application code uncommitted |

The root previously tracked no implementation files, so no history rewrite or removal from its index was required. Application and launcher contents were checked by hash before and after the conversion and were unchanged. The updated principal rules explicitly identify repository paths, branches, revisions/dirty state, instruction paths, and contract versions during delegation and review.

The guide's fresh setup and Git-verification blocks were also executed in an isolated temporary workspace. They produced three distinct clean repositories, each tracking only its own AGENTS.md and .gitignore. Local links and all Fish blocks passed syntax checks. No Codex session or application build was started by that setup check.

Git-root and ignore checks establish the local repository boundaries. They do not replace a feature run exercising cross-repository assignments, reviews, and integrated verification.

## Branch ownership policy

The root template now defines coordination on `main`, one feature branch per affected implementation repository, and principal-owned branch preparation, staging, commits, and local merges. Implementation templates contain only the worker-facing branch/merge ownership rule. The policy preserves explicit instructions to leave application changes uncommitted.

These are instruction updates, not an executed feature-branch cycle. No feature branches, application commits, or merges were created while adding this policy. The existing example remains on `main` in all three repositories with its application changes uncommitted.

## Tutorial-owned templates

Templates now live under each tutorial's own `templates/` directory. The move preserved template contents byte-for-byte; Tutorials 1 and 2 have independent copies of their initial team rules. Updated local links, copy-source paths, and Fish syntax were checked across the guides. Tutorial 3's fresh setup and repository-verification blocks were executed again in an isolated temporary workspace and produced three clean independent repositories using the new paths. No application feature run was performed for this relocation.

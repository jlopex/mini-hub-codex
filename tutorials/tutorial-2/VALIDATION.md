# Tutorial 2 validation

## Setup and coordinator messaging

Validated on 2026-12-29 with NTM 1.42.0 and a persona-compatible Codex command template, in the separate `test-tutorial` project:

- Fresh project and empty tracker.
- Native `web-team` profile-set launch with three isolated worktrees.
- Coordinator, backend, and frontend role acknowledgments.
- Current identity mapping and worker readiness reports.
- HumanOverseer request and coordinator reply (`TUTORIAL2_MESSAGE_OK`).

No per-pane role messages or additional configuration changes were needed in the successful run. This establishes startup and messaging; feature delivery was checked separately below.

## Notes-app delivery

A subsequent HumanOverseer request asked for persistent notes CRUD across backend and frontend. The coordinator created tasks, delegated both implementations, reviewed and merged their commits, assigned launcher integration to backend, then accepted the result on main at `e901d218`.

The final acceptance task `test-tutorial-tl4` records:

- All eight API/launcher tests passed.
- Fresh Python virtual environment with zero third-party runtime dependencies.
- Frontend controller and syntax checks passed.
- Live Chrome create/read/update/delete, reload persistence, safe text rendering, and desktop/mobile verification through `run.sh`.
- Launcher shutdown left both ports closed.

All four feature tasks closed. No remote push occurred. Browser verification covered Chrome; cross-browser and screen-reader audits were not performed. Generated code, tracker records, and local worktrees are deliberately excluded from this repository.

## Blockers and lessons

The first setup attempt failed because the existing custom NTM Codex command template did not consume `.SystemPromptFile`. The trusted launch configuration was corrected before the successful run; it remains a compatibility prerequisite, not a per-project workaround.

During delivery, control pane `%12` retained the deleted directory `mini-hub-codex2`. Worker directories were correct, but NTM merges were blocked. An operator changed the idle control pane to the canonical project root and notified the coordinator, which resumed. The guide now checks the control pane directory after spawning.

This validates one feature delivery with an operator intervention for the control pane directory. It does not establish unattended recovery from that failure or from arbitrary in-flight agent failures.

The folder reorganization itself has only been checked statically; these recorded runs predate it.

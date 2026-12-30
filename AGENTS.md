# Tutorial repository

This repository documents and validates coding agent workflows, including NTM teams and native Codex subagents. It is not a generated application checkout.

- Keep each approach under `tutorials/tutorial-N/`, with setup instructions in `README.md` and observed results, interventions, and limits in `VALIDATION.md`.
- Keep each tutorial's reusable agent rules under `tutorials/tutorial-N/templates/`. Tutorials own their templates independently. These rules are copied into generated projects; they do not assign implementation roles in this documentation repository.
- Create generated applications in separate sibling directories. Do not commit generated backend/frontend code, launchers, application API contracts, Beads trackers, NTM runtime state, or worktrees here.
- Keep tutorial commands consistent with the new file locations. Setup commands run in the generated project unless explicitly stated otherwise.
- Distinguish recorded validation from assumptions. Do not describe a reorganized guide as freshly executed unless it was actually run.
- Preserve existing local sessions, worktrees, runtime files, and unrelated user edits. Reorganizing documentation does not authorize stopping sessions or deleting local runtime state.

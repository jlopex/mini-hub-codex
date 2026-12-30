# Frontend implementation guidance

Read this repository's rules, the coordination workflow at the absolute path supplied in your assignment ([../AGENTS.md](../AGENTS.md) in the tutorial layout), and your current assignment before editing. This is an independent frontend Git repository; these rules do not authorize implementation or changes outside the assigned scope.

Work on the feature branch assigned by the principal and report a mismatch before editing. Branch changes, staging, commits, merges into `main`, and pushes belong to the principal under the coordination policy; do not perform them yourself.

## Implementation

- Follow the established framework, component structure, styling, and dependency management. For a new project, use the architecture agreed with the principal.
- For API integration, use the reviewed OpenAPI snapshot and version supplied with the assignment. Keep the contract read-only; do not invent endpoints, response fields, or undocumented backend behavior. Report API gaps to the principal.
- For independent UI work, follow the assignment's assumptions and leave unapproved API integration to its dependent task. Keep fixtures or mocks clearly separate from live behavior.
- Implement the assigned user flows and applicable loading, empty, success, and error states. Preserve user input on failed operations and provide confirmations where required by the agreed behavior.
- Use semantic controls, labels, keyboard interaction, safe text rendering, and responsive layouts appropriate to the task. Reuse existing UI conventions.
- Keep backend files and principal-owned plan/integration files outside your changes unless explicitly assigned. Generated client files outside `frontend/` need an explicit scope assignment.

## Checks and report

- Run relevant frontend checks for the changed behavior. Exercise the UI in a browser when tooling is available; distinguish syntax/source checks from functional browser verification. Clean up processes started for checks.
- Run Git commands from this repository or use its explicit path. Report the task ID, repository/branch/revision and dirty state, changed files, consumed contract version when relevant, commands/results with working directories, and remaining UI or integration limits. The principal reviews and accepts the task under the coordination workflow.

## Project conventions and commands

The principal fills this section as the stack is established, with the frontend structure and verified setup, test/check, and build commands where applicable. Each command must state its working directory. Generic guidance here does not imply any particular language or framework.

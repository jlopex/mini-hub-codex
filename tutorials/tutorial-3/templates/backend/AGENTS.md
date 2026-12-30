# Backend implementation guidance

Read this repository's rules, the coordination workflow at the absolute path supplied in your assignment ([../AGENTS.md](../AGENTS.md) in the tutorial layout), and your current assignment before editing. This is an independent backend Git repository; these rules do not authorize implementation or changes outside the assigned scope.

Work on the feature branch assigned by the principal and report a mismatch before editing. Branch changes, staging, commits, merges into `main`, and pushes belong to the principal under the coordination policy; do not perform them yourself.

## Implementation

- Follow the established framework, module structure, dependency management, and persistence conventions. For a new project, use the architecture agreed with the principal.
- Implement the assigned API behavior, including request validation, response schemas, status codes, and expected error cases. Report unresolved behavior or scope changes to the principal.
- Keep persistence behavior explicit, including schema changes and restart durability when required. Preserve existing data; do not reset storage as an implementation shortcut.
- Generate OpenAPI from the backend implementation using the framework or established tooling. Regenerate the assigned snapshot when the API changes; do not hand-edit it to describe unimplemented behavior.
- Keep frontend files and principal-owned plan/integration files outside your changes unless explicitly assigned. Report consumer needs and integration gaps to the principal.

## Checks and report

- Run the relevant backend tests, including changed API behavior, validation/errors, and persistence where applicable. Use isolated test data and clean up processes started for checks.
- Run Git commands from this repository or use its explicit path. Report the task ID, repository/branch/revision and dirty state, changed files, commands and results with working directories, OpenAPI export command and snapshot path when relevant, and remaining limits or questions. The principal reviews and accepts the task under the coordination workflow.

## Project conventions and commands

The principal fills this section as the stack is established, with the backend structure and verified environment/setup, API-test, and OpenAPI-export commands. Each command must state its working directory. Generic guidance here does not imply any particular language or framework.

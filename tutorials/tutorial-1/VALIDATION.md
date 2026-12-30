# Tutorial 1 validation

## Initial build: marching orders

On 2026-12-29, after the startup recovery recorded in Step 6, the human sent one initial-build request through `ntm mail send` to coordinator WhiteHarbor. The tracker was empty. The coordinator accepted the request without another kickoff and created four tasks: backend, frontend, launcher, and final verification. PearlKnoll and RubyCrane implemented their assigned scopes; WhiteHarbor reviewed exact commits, merged them, assigned launcher integration, and independently verified the result on main.

All four tasks closed at final commit `88e590579dbe6ba7248cf410cdb0d99165e7ef6b`. Verification passed: five backend and two frontend component tests, fresh dependency installation, live API/CORS/static serving, port-conflict rejection, signal and child-exit cleanup, and real Chromium add/toggle/reload, offline recovery, and desktop/mobile checks. Tasks remain in memory and reset on API restart; Safari, Firefox, and assistive technologies were not tested.

After the build request, no human task creation, worker messaging, continuation nudge, duplicate authorization, or implementation fix was needed. The observing assistant only read this project's state and agent output; it sent no additional agent instructions. Startup prompt recovery and the user-authorized session recreation happened before the request and are recorded separately. All checkouts were clean, leases released, application services stopped, and the NTM session left running. No remote push occurred.

The final verification task `mini-hub-codex-3-nxg` records the evidence and limits. Temporary artifacts were saved under `/private/tmp/hub113-verification/` and `/private/tmp/mini-hub-codex-3-build-validation.json`; these paths are local evidence, not portable prerequisites. This validates one initial build from one request, not unattended recovery of in-flight work or every future feature.

The folder reorganization itself has only been checked statically; this recorded run predates it.

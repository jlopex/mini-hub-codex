#!/bin/bash
# macOS: install backend dependencies first, then run ./run.sh.
set -euo pipefail

ROOT=$(cd "$(dirname "$0")" && pwd)
BACKEND_PID=
FRONTEND_PID=

fail() { echo "run.sh: $*" >&2; exit 1; }

# npm may launch a child shell and Node process. Stop the entire child tree.
stop_tree() {
  local pid=$1 child
  for child in $(pgrep -P "$pid" || true); do
    stop_tree "$child"
  done
  kill "$pid" 2>/dev/null || true
}

cleanup() {
  trap - EXIT INT TERM
  [ -z "$FRONTEND_PID" ] || stop_tree "$FRONTEND_PID"
  [ -z "$BACKEND_PID" ] || stop_tree "$BACKEND_PID"
  wait 2>/dev/null || true
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

for tool in node npm python3 curl pgrep lsof; do
  command -v "$tool" >/dev/null 2>&1 || fail "Required command missing: $tool"
done
[ -f "$ROOT/backend/package.json" ] || fail "Missing backend/package.json; complete the backend task first."
[ -f "$ROOT/frontend/index.html" ] || fail "Missing frontend/index.html; complete the frontend task first."
node -e 'const p=require(process.argv[1]); if (!p.scripts || !p.scripts.start) process.exit(1)' \
  "$ROOT/backend/package.json" || fail "backend/package.json needs an npm start script."

for port in 3000 8080; do
  if lsof -nP -iTCP:"$port" -sTCP:LISTEN >/dev/null 2>&1; then
    fail "Port $port is already in use. Stop that service and retry."
  fi
done

(cd "$ROOT/backend" && exec npm start) &
BACKEND_PID=$!
python3 -m http.server 8080 --bind 127.0.0.1 --directory "$ROOT/frontend" &
FRONTEND_PID=$!

ready=false
for ((attempt=0; attempt<60; attempt++)); do
  kill -0 "$BACKEND_PID" 2>/dev/null || fail "Backend exited during startup."
  kill -0 "$FRONTEND_PID" 2>/dev/null || fail "Frontend exited during startup."
  if curl --noproxy '*' -fsS --max-time 1 http://localhost:3000/api/tasks >/dev/null 2>&1 &&
     curl --noproxy '*' -fsS --max-time 1 http://localhost:8080/ >/dev/null 2>&1; then
    ready=true
    break
  fi
  sleep 0.5
done
"$ready" || fail "Services did not become ready in time."
echo "Backend: http://localhost:3000/api/tasks"
echo "Frontend: http://localhost:8080"
echo "Both HTTP checks passed. Press Ctrl-C to stop both services."

while kill -0 "$BACKEND_PID" 2>/dev/null && kill -0 "$FRONTEND_PID" 2>/dev/null; do
  sleep 1
done
fail "A service exited; stopping the other service."

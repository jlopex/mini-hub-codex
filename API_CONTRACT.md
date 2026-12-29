# API Contract - Minimal Task Manager
- Backend URL: http://localhost:3000 (Must enable CORS for *)
- Frontend URL: http://localhost:8080
- Endpoints:
  1. GET /api/tasks -> Returns HTTP 200 and JSON array: [{"id": 1, "title": "Sample task", "done": false}]
  2. POST /api/tasks -> Accepts JSON: {"title": "Task text"} -> Returns HTTP 201 and the created object
  3. PATCH /api/tasks/:id -> Toggles 'done' boolean -> Returns HTTP 200 and the updated object
  4. DELETE /api/tasks/:id -> Removes only the matching task; returns HTTP 204 with no response body. Missing IDs (including repeated deletion) return HTTP 404 and JSON {"error": "Task not found"}.
- CORS/preflight: Access-Control-Allow-Origin: *; allowed methods include GET, POST, PATCH, DELETE, OPTIONS; allow Content-Type.
- Frontend deletion: accessible Delete action per task; successful deletion updates list, counts, and empty state. HTTP 204 must not be parsed as JSON. Prevent duplicate in-flight deletion; retain the task and show a useful error on failure.

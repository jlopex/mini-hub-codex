# API Contract - Minimal Task Manager
- Backend URL: http://localhost:3000 (Must enable CORS for *)
- Frontend URL: http://localhost:8080
- Endpoints:
  1. GET /api/tasks -> Returns HTTP 200 and JSON array: [{"id": 1, "title": "Sample task", "done": false}]
  2. POST /api/tasks -> Accepts JSON: {"title": "Task text"} -> Returns HTTP 201 and the created object
  3. PATCH /api/tasks/:id -> Toggles 'done' boolean -> Returns HTTP 200 and the updated object

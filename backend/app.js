const express = require('express');

function createApp() {
  const app = express();
  const tasks = [];
  let nextId = 1;

  app.use((req, res, next) => {
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
    res.set('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });
  app.use(express.json());

  app.get('/api/tasks', (req, res) => res.json(tasks));
  app.post('/api/tasks', (req, res) => {
    if (typeof req.body?.title !== 'string' || !req.body.title.trim()) {
      return res.status(400).json({ error: 'title must be a non-empty string' });
    }
    const task = { id: nextId++, title: req.body.title, done: false };
    tasks.push(task);
    res.status(201).json(task);
  });
  app.patch('/api/tasks/:id', (req, res) => {
    const task = tasks.find(task => String(task.id) === req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    task.done = !task.done;
    res.json(task);
  });
  app.delete('/api/tasks/:id', (req, res) => {
    const index = tasks.findIndex(task => String(task.id) === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Task not found' });
    tasks.splice(index, 1);
    res.status(204).end();
  });
  return app;
}

module.exports = { createApp };

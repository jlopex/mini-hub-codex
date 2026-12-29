'use strict';

const API = 'http://localhost:3000/api/tasks';
const form = document.querySelector('#task-form');
const titleInput = document.querySelector('#task-title');
const addButton = document.querySelector('#add-task');
const list = document.querySelector('#task-list');
const status = document.querySelector('#status');
const error = document.querySelector('#error');
const retry = document.querySelector('#retry');
const count = document.querySelector('#task-count');
let tasks = [];
let loaded = false;
const deleting = new Set();
const updating = new Set();

async function request(url, options) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`Request failed (${response.status}).`);
  if (response.status === 204) return;
  return response.json();
}

function showError(message) {
  error.textContent = message;
  error.hidden = false;
}

function clearError() {
  error.hidden = true;
  error.textContent = '';
}

function render() {
  list.replaceChildren();
  const completed = tasks.filter(task => task.done).length;
  count.textContent = `${completed} of ${tasks.length} done`;
  status.hidden = tasks.length > 0;
  status.textContent = 'Your list is clear. Add your first task above.';
  for (const task of tasks) {
    const item = document.createElement('li');
    item.className = task.done ? 'task done' : 'task';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.done;
    checkbox.id = `task-${task.id}`;
    checkbox.disabled = deleting.has(task.id) || updating.has(task.id);
    const label = document.createElement('label');
    label.htmlFor = checkbox.id;
    label.textContent = task.title;
    checkbox.addEventListener('change', async () => {
      if (deleting.has(task.id) || updating.has(task.id)) return;
      updating.add(task.id);
      clearError();
      render();
      try {
        const updated = await request(`${API}/${encodeURIComponent(task.id)}`, { method: 'PATCH' });
        tasks = tasks.map(current => current.id === task.id ? updated : current);
      } catch {
        showError('Could not update this task. Please try again.');
      } finally {
        updating.delete(task.id);
        render();
      }
    });
    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'delete-task';
    deleteButton.textContent = deleting.has(task.id) ? 'Deleting…' : 'Delete';
    deleteButton.setAttribute('aria-label', `Delete task: ${task.title}`);
    deleteButton.disabled = deleting.has(task.id) || updating.has(task.id);
    deleteButton.addEventListener('click', async () => {
      if (deleting.has(task.id) || updating.has(task.id)) return;
      deleting.add(task.id);
      clearError();
      render();
      try {
        await request(`${API}/${encodeURIComponent(task.id)}`, { method: 'DELETE' });
        tasks = tasks.filter(current => current.id !== task.id);
      } catch {
        showError(`Could not delete “${task.title}”. Please try again.`);
      } finally {
        deleting.delete(task.id);
        render();
      }
    });
    item.append(checkbox, label, deleteButton);
    list.append(item);
  }
}

async function loadTasks() {
  clearError();
  retry.hidden = true;
  addButton.disabled = true;
  status.hidden = false;
  status.textContent = 'Loading your tasks…';
  try {
    const result = await request(API);
    if (!Array.isArray(result)) throw new Error('Expected task list');
    tasks = result;
    loaded = true;
    render();
  } catch {
    status.hidden = true;
    showError('Could not load your tasks. Check that the backend is running, then try again.');
    retry.hidden = false;
  } finally {
    addButton.disabled = !loaded;
  }
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  const title = titleInput.value.trim();
  if (!title || !loaded || addButton.disabled) {
    titleInput.focus();
    return;
  }
  addButton.disabled = true;
  titleInput.disabled = true;
  clearError();
  try {
    const task = await request(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title })
    });
    tasks.push(task);
    titleInput.value = '';
    render();
  } catch {
    showError('Could not add your task. Your text is saved here; please try again.');
  } finally {
    addButton.disabled = false;
    titleInput.disabled = false;
    titleInput.focus();
  }
});
retry.addEventListener('click', loadTasks);
loadTasks();

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('./app');

test('task lifecycle and CORS match the API contract', async t => {
  const server = createApp().listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const url = `http://127.0.0.1:${server.address().port}/api/tasks`;
  let response = await fetch(url);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('access-control-allow-origin'), '*');
  assert.deepEqual(await response.json(), []);
  response = await fetch(url, { method: 'OPTIONS', headers: { Origin: 'http://localhost:8080', 'Access-Control-Request-Method': 'PATCH' } });
  assert.equal(response.status, 204);
  assert.match(response.headers.get('access-control-allow-methods'), /PATCH/);
  response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: 'Sample task' }) });
  assert.equal(response.status, 201);
  const task = await response.json();
  assert.deepEqual(task, { id: 1, title: 'Sample task', done: false });
  for (const done of [true, false]) {
    response = await fetch(`${url}/1`, { method: 'PATCH' });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ...task, done });
  }
  assert.deepEqual(await (await fetch(url)).json(), [task]);
  assert.equal((await fetch(`${url}/999`, { method: 'PATCH' })).status, 404);
  assert.equal((await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })).status, 400);
});

test('deletion removes only its target and preserves creation, toggling, and CORS', async t => {
  const server = createApp().listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const url = `http://127.0.0.1:${server.address().port}/api/tasks`;
  const tasks = [];
  for (const title of ['First', 'Middle', 'Last']) {
    const response = await fetch(url, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    });
    assert.equal(response.status, 201);
    tasks.push(await response.json());
  }

  let response = await fetch(`${url}/${tasks[1].id}`, {
    method: 'OPTIONS', headers: {
      Origin: 'http://localhost:8080',
      'Access-Control-Request-Method': 'DELETE',
      'Access-Control-Request-Headers': 'Content-Type',
    },
  });
  assert.equal(response.status, 204);
  assert.equal(await response.text(), '');
  assert.equal(response.headers.get('access-control-allow-origin'), '*');
  const methods = response.headers.get('access-control-allow-methods').split(/,\s*/);
  for (const method of ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS']) {
    assert.ok(methods.includes(method));
  }
  assert.equal(response.headers.get('access-control-allow-headers'), 'Content-Type');

  response = await fetch(`${url}/${tasks[1].id}`, { method: 'DELETE' });
  assert.equal(response.status, 204);
  assert.equal(await response.text(), '');
  assert.equal(response.headers.get('access-control-allow-origin'), '*');
  const survivors = [tasks[0], tasks[2]];
  assert.deepEqual(await (await fetch(url)).json(), survivors);

  for (const id of [tasks[1].id, 999]) {
    response = await fetch(`${url}/${id}`, { method: 'DELETE' });
    assert.equal(response.status, 404);
    assert.match(response.headers.get('content-type'), /application\/json/);
    assert.deepEqual(await response.json(), { error: 'Task not found' });
    assert.equal(response.headers.get('access-control-allow-origin'), '*');
    assert.deepEqual(await (await fetch(url)).json(), survivors);
  }

  response = await fetch(`${url}/${tasks[2].id}`, { method: 'PATCH' });
  assert.equal(response.status, 200);
  const toggled = { ...tasks[2], done: true };
  assert.deepEqual(await response.json(), toggled);
  response = await fetch(url, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'After deletion' }),
  });
  assert.equal(response.status, 201);
  const created = await response.json();
  assert.deepEqual(created, { id: 4, title: 'After deletion', done: false });
  assert.deepEqual(await (await fetch(url)).json(), [tasks[0], toggled, created]);

  for (const task of [tasks[0], toggled, created]) {
    response = await fetch(`${url}/${task.id}`, { method: 'DELETE' });
    assert.equal(response.status, 204);
    assert.equal(await response.text(), '');
  }
  assert.deepEqual(await (await fetch(url)).json(), []);
});

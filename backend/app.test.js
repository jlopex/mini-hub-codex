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

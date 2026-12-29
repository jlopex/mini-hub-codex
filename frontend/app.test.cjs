const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');

// A small DOM adapter exercises the shipped event handlers without dependencies.
class Element {
  constructor(tag = '') {
    this.tagName = tag;
    this.children = [];
    this.listeners = {};
    this.attributes = {};
    this.hidden = false;
    this.disabled = false;
    this.value = '';
    this.textContent = '';
  }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children = children; }
  setAttribute(name, value) { this.attributes[name] = value; }
  addEventListener(name, callback) { this.listeners[name] = callback; }
  focus() { this.focused = true; }
  fire(name) { return this.listeners[name]({ preventDefault() {} }); }
}
const tick = () => new Promise(resolve => setImmediate(resolve));
const deferred = () => {
  let resolve;
  let reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
};
function response(status, data) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json() {
      assert.notEqual(status, 204, 'empty 204 must never be parsed as JSON');
      return Promise.resolve(data);
    }
  };
}
async function start(initialTasks) {
  const elements = Object.fromEntries([
    'task-form', 'task-title', 'add-task', 'task-list', 'status', 'error', 'retry', 'task-count'
  ].map(id => [id, new Element()]));
  const calls = [];
  const queue = [response(200, initialTasks)];
  const context = {
    document: {
      querySelector: selector => elements[selector.slice(1)],
      createElement: tag => new Element(tag)
    },
    AbortSignal,
    fetch(url, options) {
      calls.push({ url, ...options });
      assert.ok(queue.length, 'unexpected request');
      return Promise.resolve(queue.shift());
    }
  };
  vm.runInNewContext(readFileSync(`${__dirname}/app.js`, 'utf8'), context);
  await tick();
  return {
    elements, calls, queue,
    rows: () => elements['task-list'].children,
    async add(title, task) {
      queue.push(response(201, task));
      elements['task-title'].value = title;
      await elements['task-form'].fire('submit');
    }
  };
}
const first = { id: 1, title: 'First task', done: false };
const second = { id: 2, title: 'Second task', done: true };

test('accessible delete handles empty 204, counts, and the final empty state', async () => {
  const app = await start([first, second]);
  const button = app.rows()[0].children[2];
  assert.equal(button.tagName, 'button');
  assert.equal(button.type, 'button');
  assert.equal(button.attributes['aria-label'], 'Delete task: First task');
  app.queue.push(response(204));
  await button.fire('click');
  assert.equal(app.calls[1].method, 'DELETE');
  assert.equal(app.calls[1].url, 'http://localhost:3000/api/tasks/1');
  assert.equal(app.rows().length, 1);
  assert.equal(app.rows()[0].children[1].textContent, second.title);
  assert.equal(app.elements['task-count'].textContent, '1 of 1 done');
  app.queue.push(response(204));
  await app.rows()[0].children[2].fire('click');
  assert.equal(app.rows().length, 0);
  assert.equal(app.elements['task-count'].textContent, '0 of 0 done');
  assert.equal(app.elements.status.hidden, false);
  assert.match(app.elements.status.textContent, /Add your first task/);
  assert.equal(app.elements.error.hidden, true);
});

test('deletion stays disabled and suppresses duplicate requests across add rerenders', async () => {
  const app = await start([first]);
  const pending = deferred();
  app.queue.push(pending.promise);
  const originalButton = app.rows()[0].children[2];
  const deletion = originalButton.fire('click');
  assert.equal(app.rows()[0].children[2].disabled, true);
  assert.equal(app.rows()[0].children[2].textContent, 'Deleting…');
  await app.add('Second task', second);
  assert.equal(app.rows()[0].children[2].disabled, true);
  assert.equal(app.rows()[0].children[0].disabled, true);
  await app.rows()[0].children[2].fire('click');
  await originalButton.fire('click');
  await app.rows()[0].children[0].fire('change');
  assert.equal(app.calls.filter(call => call.method === 'DELETE').length, 1);
  assert.equal(app.calls.filter(call => call.method === 'PATCH').length, 0);
  pending.resolve(response(204));
  await deletion;
  assert.equal(app.rows().length, 1);
  assert.equal(app.rows()[0].children[1].textContent, second.title);
});

for (const failure of [404, 500, 'network']) {
  test(`${failure} deletion failure retains the task and permits retry`, async () => {
    const app = await start([first]);
    const pending = deferred();
    app.queue.push(pending.promise);
    const deletion = app.rows()[0].children[2].fire('click');
    if (failure === 'network') pending.reject(new Error('offline'));
    else pending.resolve(response(failure, { error: 'Task not found' }));
    await deletion;
    assert.equal(app.rows().length, 1);
    assert.equal(app.rows()[0].children[1].textContent, first.title);
    assert.equal(app.rows()[0].children[2].disabled, false);
    assert.equal(app.elements['task-count'].textContent, '0 of 1 done');
    assert.equal(app.elements.error.hidden, false);
    assert.match(app.elements.error.textContent, /Could not delete.*First task.*try again/);
    app.queue.push(response(204));
    await app.rows()[0].children[2].fire('click');
    assert.equal(app.rows().length, 0);
    assert.equal(app.elements.error.hidden, true);
  });
}

test('add and toggle retain the API contract and coordinate with deletion', async () => {
  const app = await start([]);
  await app.add('  First task  ', first);
  assert.equal(app.calls[1].method, 'POST');
  assert.deepEqual(JSON.parse(app.calls[1].body), { title: 'First task' });
  assert.equal(app.calls[1].headers['Content-Type'], 'application/json');
  assert.equal(app.elements['task-title'].value, '');
  const pending = deferred();
  app.queue.push(pending.promise);
  const change = app.rows()[0].children[0].fire('change');
  await app.add(second.title, second);
  assert.equal(app.rows()[0].children[2].disabled, true);
  await app.rows()[0].children[2].fire('click');
  await app.rows()[0].children[0].fire('change');
  assert.equal(app.calls.filter(call => call.method === 'DELETE').length, 0);
  assert.equal(app.calls.filter(call => call.method === 'PATCH').length, 1);
  pending.resolve(response(200, { ...first, done: true }));
  await change;
  assert.equal(app.rows()[0].children[0].checked, true);
  assert.equal(app.rows()[0].children[2].disabled, false);
  assert.equal(app.elements['task-count'].textContent, '2 of 2 done');
});

test('add and toggle failures preserve input and task state', async () => {
  const app = await start([first]);
  app.queue.push(response(500));
  app.elements['task-title'].value = 'Keep this text';
  await app.elements['task-form'].fire('submit');
  assert.equal(app.elements['task-title'].value, 'Keep this text');
  assert.equal(app.elements['add-task'].disabled, false);
  assert.equal(app.rows().length, 1);
  app.queue.push(response(500));
  app.rows()[0].children[0].checked = true;
  await app.rows()[0].children[0].fire('change');
  assert.equal(app.rows()[0].children[0].checked, false);
  assert.equal(app.rows()[0].children[0].disabled, false);
  assert.match(app.elements.error.textContent, /Could not update/);
});

const test = require('node:test');
const assert = require('node:assert');
const os = require('os');
const path = require('path');
const fs = require('fs');

process.env.DATA_FILE = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'inv-')), 'inventory.json');
const server = require('./server');

let base;
test.before(() => new Promise((r) => server.listen(0, () => { base = `http://localhost:${server.address().port}`; r(); })));
test.after(() => server.close());

const call = async (method, url, body) => {
  const res = await fetch(base + url, { method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });
  return { status: res.status, body: res.status === 204 ? null : await res.json() };
};

test('submits an item and lists it', async () => {
  const r = await call('POST', '/api/inventory', { sku: 'A-1', name: 'Widget', quantity: '5', unitCost: '2.5' });
  assert.strictEqual(r.status, 201);
  assert.strictEqual(r.body.quantity, 5);
  assert.strictEqual(r.body.unitCost, 2.5);
  const list = await call('GET', '/api/inventory');
  assert.strictEqual(list.body.length, 1);
});

test('rejects invalid input with field errors', async () => {
  const r = await call('POST', '/api/inventory', { sku: '', name: '', quantity: -1 });
  assert.strictEqual(r.status, 422);
  assert.ok(r.body.fields.sku && r.body.fields.name && r.body.fields.quantity);
});

test('rejects duplicate SKU case-insensitively', async () => {
  const r = await call('POST', '/api/inventory', { sku: 'a-1', name: 'Dup', quantity: 1 });
  assert.strictEqual(r.status, 409);
});

test('rejects malformed JSON', async () => {
  const res = await fetch(base + '/api/inventory', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{bad' });
  assert.strictEqual(res.status, 400);
});

test('updates and deletes', async () => {
  const { body: item } = await call('POST', '/api/inventory', { sku: 'B-2', name: 'Gadget', quantity: 1 });
  const up = await call('PUT', `/api/inventory/${item.id}`, { sku: 'B-2', name: 'Gadget 2', quantity: 9 });
  assert.strictEqual(up.status, 200);
  assert.strictEqual(up.body.quantity, 9);
  assert.strictEqual((await call('DELETE', `/api/inventory/${item.id}`)).status, 204);
  assert.strictEqual((await call('GET', `/api/inventory/${item.id}`)).status, 404);
});

test('serves the front end', async () => {
  const res = await fetch(base + '/');
  assert.strictEqual(res.status, 200);
  assert.match(await res.text(), /IBXchange/);
});

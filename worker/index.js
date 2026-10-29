// Cloudflare Worker: same /api/inventory contract as server.js, backed by D1.
// Static front end (public/) is served by the assets binding.
import { validate } from '../validate.js';

const json = (body, status = 200) =>
  new Response(body === null ? null : JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const FIELDS = ['sku', 'name', 'quantity', 'unitCost', 'category', 'location', 'notes'];

async function readJson(request) {
  try {
    return JSON.parse((await request.text()) || 'null');
  } catch {
    throw { status: 400, message: 'Invalid JSON' };
  }
}

async function skuTaken(db, sku, exceptId) {
  const row = await db.prepare('SELECT id FROM inventory_items WHERE sku = ?1 COLLATE NOCASE AND id != ?2').bind(sku, exceptId || '').first();
  return !!row;
}

async function handle(request, env, url) {
  const m = url.pathname.match(/^\/api\/inventory(?:\/([\w-]+))?$/);
  if (!m) return json({ error: 'Not found' }, 404);
  const id = m[1];
  const db = env.DB;
  const method = request.method;

  if (method === 'GET' && !id) {
    const { results } = await db.prepare('SELECT * FROM inventory_items ORDER BY createdAt').all();
    return json(results);
  }
  if (method === 'GET') {
    const item = await db.prepare('SELECT * FROM inventory_items WHERE id = ?1').bind(id).first();
    return item ? json(item) : json({ error: 'Item not found' }, 404);
  }

  if (method === 'POST' && !id) {
    const { errors, value } = validate(await readJson(request));
    if (Object.keys(errors).length) return json({ error: 'Validation failed', fields: errors }, 422);
    if (await skuTaken(db, value.sku)) return json({ error: 'Validation failed', fields: { sku: 'That SKU already exists' } }, 409);
    const now = new Date().toISOString();
    const item = { id: crypto.randomUUID(), ...value, createdAt: now, updatedAt: now };
    await db
      .prepare('INSERT INTO inventory_items (id, sku, name, quantity, unitCost, category, location, notes, createdAt, updatedAt) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10)')
      .bind(item.id, item.sku, item.name, item.quantity, item.unitCost, item.category, item.location, item.notes, now, now)
      .run();
    return json(item, 201);
  }

  if ((method === 'PUT' || method === 'PATCH') && id) {
    const existing = await db.prepare('SELECT * FROM inventory_items WHERE id = ?1').bind(id).first();
    if (!existing) return json({ error: 'Item not found' }, 404);
    const { errors, value } = validate(await readJson(request), { partial: method === 'PATCH' });
    if (Object.keys(errors).length) return json({ error: 'Validation failed', fields: errors }, 422);
    if (value.sku && (await skuTaken(db, value.sku, id))) return json({ error: 'Validation failed', fields: { sku: 'That SKU already exists' } }, 409);
    const item = { ...existing, ...value, updatedAt: new Date().toISOString() };
    await db
      .prepare('UPDATE inventory_items SET sku=?2, name=?3, quantity=?4, unitCost=?5, category=?6, location=?7, notes=?8, updatedAt=?9 WHERE id=?1')
      .bind(id, ...FIELDS.map((f) => item[f]), item.updatedAt)
      .run();
    return json(item);
  }

  if (method === 'DELETE' && id) {
    const r = await db.prepare('DELETE FROM inventory_items WHERE id = ?1').bind(id).run();
    return r.meta.changes ? json(null, 204) : json({ error: 'Item not found' }, 404);
  }
  return json({ error: 'Method not allowed' }, 405);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    try {
      return await handle(request, env, url);
    } catch (e) {
      if (e && e.status) return json({ error: e.message }, e.status);
      console.error(e);
      return json({ error: 'Internal server error' }, 500);
    }
  },
};

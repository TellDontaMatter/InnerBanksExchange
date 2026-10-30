// IBX Exchange on Cloudflare: one Worker serves the pages (public/) and the API (/api/*), data lives in D1.
//   POST   /api/items            public   intake form submits here
//   GET    /api/items/:id/photo  public   item photo (ids are random UUIDs)
//   GET    /api/items            admin    shop back end list
//   PATCH  /api/items/:id        admin    change status
//   DELETE /api/items/:id        admin    remove item
// Admin = header "Authorization: Bearer <ADMIN_TOKEN>". If ADMIN_TOKEN is not set, admin routes are closed.

const STATUSES = ['Available', 'Pending', 'Reserved'];
const MAX_BODY = 600 * 1024;
const MAX_PHOTO = 400000; // characters of data URL

const json = (body, status = 200) =>
  new Response(body === null ? null : JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

class HttpError extends Error {
  constructor(status, message, fields) { super(message); this.status = status; this.fields = fields; }
}

async function sha256(s) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
}
async function isAdmin(request, env) {
  if (!env.ADMIN_TOKEN) return false;
  const m = (request.headers.get('Authorization') || '').match(/^Bearer (.+)$/);
  if (!m) return false;
  const [a, b] = await Promise.all([sha256(m[1]), sha256(env.ADMIN_TOKEN)]);
  return crypto.subtle.timingSafeEqual(a, b);
}
async function requireAdmin(request, env) {
  if (!(await isAdmin(request, env))) throw new HttpError(401, env.ADMIN_TOKEN ? 'Admin token required' : 'Admin access is not set up yet (ADMIN_TOKEN is missing)');
}

async function readJson(request) {
  const text = await request.text();
  if (text.length > MAX_BODY) throw new HttpError(413, 'Request too large');
  try { return JSON.parse(text || 'null'); } catch { throw new HttpError(400, 'Invalid JSON'); }
}

function validateItem(body) {
  const fields = {};
  if (body === null || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Body must be a JSON object');
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (!name) fields.name = 'Name is required';
  else if (name.length > 200) fields.name = 'Name must be 200 characters or fewer';

  const price = Number(body.price);
  if (body.price === '' || body.price == null || !Number.isFinite(price) || price < 0) fields.price = 'Enter a price, 0 or more';

  const category = (typeof body.category === 'string' ? body.category.trim() : '') || 'General';
  if (category.length > 100) fields.category = 'Category must be 100 characters or fewer';

  const status = body.status == null || body.status === '' ? 'Available' : body.status;
  if (!STATUSES.includes(status)) fields.status = 'Status must be one of: ' + STATUSES.join(', ');

  let photo = null;
  if (body.photo != null && body.photo !== '') {
    if (typeof body.photo !== 'string' || !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(body.photo)) fields.photo = 'Photo must be a JPEG';
    else if (body.photo.length > MAX_PHOTO) fields.photo = 'Photo is too large';
    else photo = body.photo;
  }
  if (Object.keys(fields).length) throw new HttpError(422, 'Validation failed', fields);
  return { name, price: Math.round(price * 100) / 100, category, status, photo };
}

async function handleApi(request, env, url) {
  const m = url.pathname.match(/^\/api\/items(?:\/([\w-]+)(\/photo)?)?$/);
  if (!m) throw new HttpError(404, 'Not found');
  const [, id, photoPath] = m;
  const db = env.DB;
  const method = request.method;

  if (method === 'POST' && !id) {
    const v = validateItem(await readJson(request));
    const item = { id: crypto.randomUUID(), ...v, createdAt: new Date().toISOString() };
    await db.prepare('INSERT INTO items (id, name, price, category, status, photo, createdAt) VALUES (?1,?2,?3,?4,?5,?6,?7)')
      .bind(item.id, item.name, item.price, item.category, item.status, item.photo, item.createdAt).run();
    return json({ id: item.id, name: item.name, price: item.price, category: item.category, status: item.status, hasPhoto: !!item.photo, createdAt: item.createdAt }, 201);
  }

  if (method === 'GET' && id && photoPath) {
    const row = await db.prepare('SELECT photo FROM items WHERE id = ?1').bind(id).first();
    if (!row || !row.photo) throw new HttpError(404, 'No photo');
    const bin = atob(row.photo.slice('data:image/jpeg;base64,'.length));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return new Response(bytes, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=86400' } });
  }

  if (method === 'GET' && !id) {
    await requireAdmin(request, env);
    const { results } = await db.prepare(
      'SELECT id, name, price, category, status, photo IS NOT NULL AS hasPhoto, createdAt FROM items ORDER BY createdAt DESC LIMIT 200'
    ).all();
    return json(results.map((r) => ({ ...r, hasPhoto: !!r.hasPhoto })));
  }

  if (method === 'PATCH' && id && !photoPath) {
    await requireAdmin(request, env);
    const body = await readJson(request);
    if (!body || !STATUSES.includes(body.status)) throw new HttpError(422, 'Validation failed', { status: 'Status must be one of: ' + STATUSES.join(', ') });
    const r = await db.prepare('UPDATE items SET status = ?2 WHERE id = ?1').bind(id, body.status).run();
    if (!r.meta.changes) throw new HttpError(404, 'Item not found');
    return json({ id, status: body.status });
  }

  if (method === 'DELETE' && id && !photoPath) {
    await requireAdmin(request, env);
    const r = await db.prepare('DELETE FROM items WHERE id = ?1').bind(id).run();
    if (!r.meta.changes) throw new HttpError(404, 'Item not found');
    return json(null, 204);
  }

  throw new HttpError(405, 'Method not allowed');
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    try {
      return await handleApi(request, env, url);
    } catch (e) {
      if (e instanceof HttpError) return json({ error: e.message, ...(e.fields ? { fields: e.fields } : {}) }, e.status);
      console.error(e);
      return json({ error: 'Internal server error' }, 500);
    }
  },
};

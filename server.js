// IBXchange inventory server. Zero dependencies: node server.js
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'data', 'inventory.json');
const PUBLIC_DIR = path.join(__dirname, 'public');
const MAX_BODY = 100 * 1024;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
};

// ---- storage -------------------------------------------------------------
fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
let items = [];
try {
  items = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
} catch (e) {
  if (e.code !== 'ENOENT') throw e;
}

function save() {
  // write to temp file then rename so a crash never leaves a corrupt file
  const tmp = DATA_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(items, null, 2));
  fs.renameSync(tmp, DATA_FILE);
}

const { validate } = require('./validate');

function skuTaken(sku, exceptId) {
  return items.some((i) => i.sku.toLowerCase() === sku.toLowerCase() && i.id !== exceptId);
}

// ---- http helpers --------------------------------------------------------
function send(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) });
  res.end(body);
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        reject({ status: 413, message: 'Request too large' });
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || 'null'));
      } catch {
        reject({ status: 400, message: 'Invalid JSON' });
      }
    });
    req.on('error', () => reject({ status: 400, message: 'Request error' }));
  });
}

// ---- api -----------------------------------------------------------------
async function api(req, res, url) {
  const m = url.pathname.match(/^\/api\/inventory(?:\/([\w-]+))?$/);
  if (!m) return send(res, 404, { error: 'Not found' });
  const id = m[1];

  if (req.method === 'GET' && !id) return send(res, 200, items);
  if (req.method === 'GET') {
    const item = items.find((i) => i.id === id);
    return item ? send(res, 200, item) : send(res, 404, { error: 'Item not found' });
  }

  if (req.method === 'POST' && !id) {
    const { errors, value } = validate(await readJson(req));
    if (Object.keys(errors).length) return send(res, 422, { error: 'Validation failed', fields: errors });
    if (skuTaken(value.sku)) return send(res, 409, { error: 'Validation failed', fields: { sku: 'That SKU already exists' } });
    const now = new Date().toISOString();
    const item = { id: crypto.randomUUID(), ...value, createdAt: now, updatedAt: now };
    items.push(item);
    save();
    return send(res, 201, item);
  }

  if ((req.method === 'PUT' || req.method === 'PATCH') && id) {
    const idx = items.findIndex((i) => i.id === id);
    if (idx < 0) return send(res, 404, { error: 'Item not found' });
    const { errors, value } = validate(await readJson(req), { partial: req.method === 'PATCH' });
    if (Object.keys(errors).length) return send(res, 422, { error: 'Validation failed', fields: errors });
    if (value.sku && skuTaken(value.sku, id)) return send(res, 409, { error: 'Validation failed', fields: { sku: 'That SKU already exists' } });
    items[idx] = { ...items[idx], ...value, updatedAt: new Date().toISOString() };
    save();
    return send(res, 200, items[idx]);
  }

  if (req.method === 'DELETE' && id) {
    const idx = items.findIndex((i) => i.id === id);
    if (idx < 0) return send(res, 404, { error: 'Item not found' });
    items.splice(idx, 1);
    save();
    res.writeHead(204);
    return res.end();
  }

  send(res, 405, { error: 'Method not allowed' });
}

function serveStatic(req, res, url) {
  const rel = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname);
  const file = path.join(PUBLIC_DIR, rel);
  if (!file.startsWith(PUBLIC_DIR + path.sep)) return send(res, 403, { error: 'Forbidden' });
  fs.readFile(file, (err, data) => {
    if (err) return send(res, 404, { error: 'Not found' });
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  try {
    if (url.pathname.startsWith('/api/')) await api(req, res, url);
    else serveStatic(req, res, url);
  } catch (e) {
    if (e && e.status) return send(res, e.status, { error: e.message });
    console.error(e);
    send(res, 500, { error: 'Internal server error' });
  }
});

if (require.main === module) {
  server.listen(PORT, () => console.log(`IBXchange inventory running at http://localhost:${PORT}`));
}
module.exports = server;

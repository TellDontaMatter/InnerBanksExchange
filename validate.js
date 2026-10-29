// Shared by the Node server and the Cloudflare Worker.
function validate(body, { partial = false } = {}) {
  const errors = {};
  const out = {};
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return { errors: { _: 'Body must be a JSON object' } };
  }

  const str = (key, { required, max }) => {
    if (!(key in body) && partial) return;
    const v = body[key] == null ? '' : String(body[key]).trim();
    if (!v && required) errors[key] = `${key} is required`;
    else if (v.length > max) errors[key] = `${key} must be at most ${max} characters`;
    else out[key] = v;
  };
  str('sku', { required: true, max: 64 });
  str('name', { required: true, max: 200 });
  str('category', { required: false, max: 100 });
  str('location', { required: false, max: 100 });
  str('notes', { required: false, max: 2000 });

  if ('quantity' in body || !partial) {
    const q = Number(body.quantity);
    if (body.quantity === '' || body.quantity == null || !Number.isInteger(q) || q < 0) {
      errors.quantity = 'quantity must be a whole number, 0 or more';
    } else out.quantity = q;
  }
  if ('unitCost' in body || !partial) {
    if (body.unitCost === '' || body.unitCost == null) out.unitCost = 0;
    else {
      const c = Number(body.unitCost);
      if (!Number.isFinite(c) || c < 0) errors.unitCost = 'unitCost must be a number, 0 or more';
      else out.unitCost = Math.round(c * 100) / 100;
    }
  }
  return { errors, value: out };
}


module.exports = { validate };

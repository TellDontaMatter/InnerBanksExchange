const API = '/api/inventory';
const form = document.getElementById('item-form');
const statusEl = document.getElementById('status');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const rowsEl = document.getElementById('rows');
const emptyEl = document.getElementById('empty');
const searchEl = document.getElementById('search');
let items = [];

const money = new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' });

async function request(url, options) {
  let res;
  try {
    res = await fetch(url, options);
  } catch {
    throw { message: 'Cannot reach the server. Is it running?' };
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw { message: data.error || `Request failed (${res.status})`, fields: data.fields };
  return data;
}

function setStatus(msg, ok) {
  statusEl.textContent = msg;
  statusEl.className = msg ? (ok ? 'ok' : 'bad') : '';
}

function showFieldErrors(fields = {}) {
  form.querySelectorAll('.err').forEach((el) => (el.textContent = fields[el.dataset.for] || ''));
  form.querySelectorAll('input').forEach((el) => el.classList.toggle('invalid', !!fields[el.name]));
}

function formData() {
  const d = Object.fromEntries(new FormData(form));
  delete d.id;
  return d;
}

function render() {
  const q = searchEl.value.trim().toLowerCase();
  const shown = items.filter((i) => !q || [i.sku, i.name, i.category, i.location].some((v) => (v || '').toLowerCase().includes(q)));
  rowsEl.replaceChildren();
  for (const i of shown) {
    const tr = document.createElement('tr');
    const cells = [i.sku, i.name, i.quantity, money.format(i.unitCost || 0), i.category, i.location];
    cells.forEach((v, n) => {
      const td = document.createElement('td');
      td.textContent = v ?? ''; // textContent: no HTML injection
      if (n === 2 || n === 3) td.className = 'num';
      tr.append(td);
    });
    const td = document.createElement('td');
    td.className = 'btns';
    const edit = document.createElement('button');
    edit.className = 'small secondary';
    edit.textContent = 'Edit';
    edit.onclick = () => startEdit(i);
    const del = document.createElement('button');
    del.className = 'small danger';
    del.textContent = 'Delete';
    del.onclick = () => remove(i);
    td.append(edit, del);
    tr.append(td);
    rowsEl.append(tr);
  }
  emptyEl.hidden = shown.length > 0;
  emptyEl.textContent = items.length ? 'No matches.' : 'No inventory yet.';
}

async function load() {
  try {
    items = await request(API);
    render();
  } catch (e) {
    setStatus(e.message, false);
  }
}

function startEdit(item) {
  for (const [k, v] of Object.entries(item)) if (form.elements[k]) form.elements[k].value = v ?? '';
  document.getElementById('form-title').textContent = 'Edit item';
  submitBtn.textContent = 'Save changes';
  cancelBtn.hidden = false;
  showFieldErrors();
  setStatus('');
  form.scrollIntoView({ behavior: 'smooth' });
}

function resetForm() {
  form.reset();
  form.elements.id.value = '';
  document.getElementById('form-title').textContent = 'Submit inventory';
  submitBtn.textContent = 'Submit';
  cancelBtn.hidden = true;
  showFieldErrors();
}

async function remove(item) {
  if (!confirm(`Delete ${item.sku} – ${item.name}?`)) return;
  try {
    await request(`${API}/${item.id}`, { method: 'DELETE' });
    setStatus('Item deleted.', true);
    await load();
  } catch (e) {
    setStatus(e.message, false);
  }
}

form.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  showFieldErrors();
  setStatus('');
  const id = form.elements.id.value;
  submitBtn.disabled = true; // prevents double submits
  try {
    await request(id ? `${API}/${id}` : API, {
      method: id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData()),
    });
    setStatus(id ? 'Item updated.' : 'Item submitted.', true);
    resetForm();
    await load();
  } catch (e) {
    showFieldErrors(e.fields);
    setStatus(e.message, false);
  } finally {
    submitBtn.disabled = false;
  }
});

cancelBtn.addEventListener('click', () => { resetForm(); setStatus(''); });
searchEl.addEventListener('input', render);
load();

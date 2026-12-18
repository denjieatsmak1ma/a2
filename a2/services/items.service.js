const crypto = require('crypto');
const repo = require('../models/items.repository');
const { GENRES } = require('../models/items.schema');
const { HttpError } = require('../lib/errors');

const SORT_FIELDS = ['title', 'author', 'year', 'pages'];
const NUMERIC_SORT = new Set(['year', 'pages']);

function parseListQuery(query = {}, { defaultLimit = null } = {}) {
  const errors = {};
  const str = (k) => {
    const v = query[k];
    if (v === undefined) return '';
    if (typeof v !== 'string') { errors[k] = 'must be a single value'; return ''; }
    return v.trim();
  };
  const q = str('q');
  const genre = str('genre');
  const sort = str('sort') || 'title';
  const order = str('order') || 'asc';

  if (genre && !GENRES.includes(genre)) errors.genre = `must be one of: ${GENRES.join(', ')}`;
  if (!SORT_FIELDS.includes(sort)) errors.sort = `must be one of: ${SORT_FIELDS.join(', ')}`;
  if (!['asc', 'desc'].includes(order)) errors.order = 'must be asc or desc';

  const intParam = (k, def, max) => {
    const raw = str(k);
    if (raw === '') return def;
    if (!/^\d+$/.test(raw) || Number(raw) < 1 || Number(raw) > max) {
      errors[k] = `must be an integer between 1 and ${max}`;
      return def;
    }
    return Number(raw);
  };
  const page = intParam('page', 1, 1000000);
  const limit = intParam('limit', defaultLimit, 100);

  if (Object.keys(errors).length) {
    const msg = Object.entries(errors).map(([k, m]) => `${k} ${m}`).join('; ');
    throw new HttpError(400, `Invalid query: ${msg}`, errors);
  }
  return { q, genre, sort, order, page, limit };
}

async function list(query, options) {
  const opts = parseListQuery(query, options);
  let items = await repo.findAll();

  if (opts.q) {
    const needle = opts.q.toLowerCase();
    items = items.filter((b) => [b.title, b.author, b.notes].some((t) => (t || '').toLowerCase().includes(needle)));
  }
  if (opts.genre) items = items.filter((b) => b.genre === opts.genre);

  const dir = opts.order === 'desc' ? -1 : 1;
  items.sort((a, b) => {
    const cmp = NUMERIC_SORT.has(opts.sort)
      ? a[opts.sort] - b[opts.sort]
      : String(a[opts.sort]).localeCompare(String(b[opts.sort]));
    return cmp * dir;
  });

  const total = items.length;
  let pages = 1;
  if (opts.limit) {
    pages = Math.max(1, Math.ceil(total / opts.limit));
    items = items.slice((opts.page - 1) * opts.limit, opts.page * opts.limit);
  }
  return { items, total, pages, opts };
}

async function getById(id) {
  const item = await repo.findById(id);
  if (!item) throw new HttpError(404, `Book "${id}" was not found`);
  return item;
}

// Business rule (R8): ISBN must be unique -> 409 Conflict.
const normIsbn = (s) => String(s).replace(/-/g, '').toUpperCase();
async function assertUniqueIsbn(isbn, ignoreId) {
  const all = await repo.findAll();
  const clash = all.find((b) => b.id !== ignoreId && normIsbn(b.isbn) === normIsbn(isbn));
  if (clash) {
    throw new HttpError(409, `A book with ISBN ${isbn} already exists ("${clash.title}")`, {
      isbn: 'This ISBN is already used by another book'
    });
  }
}

async function create(data) {
  await assertUniqueIsbn(data.isbn);
  const now = new Date().toISOString();
  return repo.insert({ notes: '', ...data, id: crypto.randomUUID(), createdAt: now, updatedAt: now });
}

async function update(id, data) {
  await getById(id);
  await assertUniqueIsbn(data.isbn, id);
  return repo.update(id, { notes: '', ...data, updatedAt: new Date().toISOString() });
}

async function remove(id) {
  await getById(id);
  await repo.remove(id);
}

module.exports = { list, getById, create, update, remove, parseListQuery, SORT_FIELDS };

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const request = require('supertest');

// Use a temporary copy of the seed data so tests never touch data/books.json.
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'a2-')), 'books.json');
fs.copyFileSync(path.join(__dirname, '..', 'data', 'books.json'), tmp);
process.env.DATA_FILE = tmp;
process.env.LOG = 'off';
const app = require('../app');
const { validateObject } = require('../lib/validation');

const valid = { title: 'Test Book', author: 'Some Author', isbn: '9781234567897', genre: 'fiction', year: '2020', pages: '100', status: 'available', notes: '' };

after(() => fs.rmSync(path.dirname(tmp), { recursive: true, force: true }));

test('GET /api/books returns at least 8 records', async () => {
  const res = await request(app).get('/api/books');
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.body) && res.body.length >= 8);
});

test('GET /api/books supports filter and sort', async () => {
  const res = await request(app).get('/api/books?genre=fantasy&sort=year&order=desc');
  assert.equal(res.status, 200);
  assert.ok(res.body.length >= 2);
  assert.ok(res.body.every((b) => b.genre === 'fantasy'));
  assert.ok(res.body[0].year >= res.body[1].year);
});

test('GET /api/books rejects invalid sort with 400 JSON', async () => {
  const res = await request(app).get('/api/books?sort=password');
  assert.equal(res.status, 400);
  assert.equal(res.body.error, 'BadRequest');
});

test('GET /api/books/:id returns 404 JSON for unknown id', async () => {
  const res = await request(app).get('/api/books/does-not-exist');
  assert.equal(res.status, 404);
  assert.equal(res.body.error, 'NotFound');
  assert.ok(res.body.message);
});

test('unknown /api path returns JSON 404, unknown page returns HTML 404', async () => {
  const api = await request(app).get('/api/nothing');
  assert.equal(api.status, 404);
  assert.match(api.headers['content-type'], /json/);
  const page = await request(app).get('/nothing');
  assert.equal(page.status, 404);
  assert.match(page.headers['content-type'], /html/);
});

test('POST /books with invalid data: 400, form re-rendered with errors and entered values', async () => {
  const res = await request(app).post('/books').type('form').send({ ...valid, title: 'X', year: 'abc' });
  assert.equal(res.status, 400);
  assert.match(res.text, /at least 2 characters/);
  assert.match(res.text, /value="Some Author"/);
});

test('POST /books creates (303), then duplicate ISBN gives 409', async () => {
  const created = await request(app).post('/books').type('form').send(valid);
  assert.equal(created.status, 303);
  assert.match(created.headers.location, /^\/books\/[0-9a-f-]{36}\?msg=created$/);
  const dup = await request(app).post('/books').type('form').send(valid);
  assert.equal(dup.status, 409);
  assert.match(dup.text, /already used/);
});

test('update and delete follow PRG with 303', async () => {
  const created = await request(app).post('/books').type('form').send({ ...valid, isbn: '9780000000002' });
  const id = created.headers.location.split('?')[0].split('/').pop();
  const upd = await request(app).post(`/books/${id}`).type('form').send({ ...valid, isbn: '9780000000002', title: 'Renamed Book' });
  assert.equal(upd.status, 303);
  const del = await request(app).post(`/books/${id}/delete`);
  assert.equal(del.status, 303);
  assert.equal((await request(app).get(`/books/${id}`)).status, 404);
});

test('user input is escaped (XSS)', async () => {
  const xss = '<script>alert(1)</script>';
  const created = await request(app).post('/books').type('form').send({ ...valid, title: xss, isbn: '9780000000019' });
  const page = await request(app).get(created.headers.location);
  assert.ok(!page.text.includes(xss));
  assert.ok(page.text.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
});

test('/new is not treated as an id', async () => {
  assert.equal((await request(app).get('/books/new')).status, 200);
});

test('validator collects all errors and supports all types', () => {
  const schema = {
    s: { type: 'string', required: true, min: 2 },
    n: { type: 'number', max: 5 },
    i: { type: 'integer' },
    d: { type: 'date' },
    e: { type: 'enum', values: ['a', 'b'] }
  };
  const bad = validateObject(schema, { s: 'x', n: '9', i: '1.5', d: '2020-02-31', e: 'z' });
  assert.deepEqual(Object.keys(bad.errors).sort(), ['d', 'e', 'i', 'n', 's']);
  const ok = validateObject(schema, { s: 'hello', n: '3', i: '2', d: '2020-02-29', e: 'a' });
  assert.deepEqual(ok.errors, {});
  assert.equal(ok.values.n, 3);
});

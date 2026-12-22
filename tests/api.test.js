const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const request = require('supertest');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'events-'));
process.env.DATA_FILE = path.join(dir, 'events.json');
fs.copyFileSync(path.join(__dirname, '..', 'data', 'events.json'), process.env.DATA_FILE);

const app = require('../app');

test.mock.method(console, 'log', () => {});
test.after(() => fs.rmSync(dir, { recursive: true, force: true }));

const valid = {
  title: 'Test event', category: 'concert', venue: 'Test Hall', date: '2027-07-01',
  basePrice: '100', capacity: '10', ticketsSold: '0',
};
const post = (url, data) => request(app).post(url).type('form').send(data);

test('GET /api/events returns at least 8 events', async () => {
  const res = await request(app).get('/api/events').expect(200);
  assert.ok(res.body.length >= 8);
});

test('search, filter and sort work together', async () => {
  const res = await request(app)
    .get('/api/events?q=BARYS&category=concert&sort=basePrice&order=desc').expect(200);
  assert.deepStrictEqual(res.body.map((e) => e.title), ['Rock Night']);
});

test('invalid query values give 400', async () => {
  for (const query of ['sort=venue', 'order=up', 'sort=', 'category=cinema']) {
    await request(app).get(`/api/events?${query}`).expect(400);
  }
  await request(app).get('/events?page=0').expect(400);
});

test('unknown id and unknown API path give JSON 404', async () => {
  for (const url of ['/api/events/nope', '/api/nope']) {
    const res = await request(app).get(url).expect(404);
    assert.strictEqual(res.body.error, 'NotFound');
  }
});

test('GET /api/calculate: 200 and 400', async () => {
  const ok = await request(app)
    .get('/api/calculate?basePrice=10000&quantity=2&buyerType=student&daysBefore=10').expect(200);
  assert.strictEqual(ok.body.result.total, 16800);
  const bad = await request(app).get('/api/calculate?quantity=0').expect(400);
  assert.ok(bad.body.details.quantity && bad.body.details.basePrice);
});

test('validator: 400 shows all errors and keeps the entered values', async () => {
  const res = await post('/events', { ...valid, title: 'A', date: '2027-02-30' }).expect(400);
  assert.match(res.text, /title must have at least 2/);
  assert.match(res.text, /date must be a date/);
  assert.match(res.text, /value="Test Hall"/);
});

test('create, update, delete use 303 and are saved', async () => {
  const created = await post('/events', valid).expect(303);
  const url = created.headers.location.split('?')[0];
  await post(url, { ...valid, title: 'Changed' }).expect(303);
  const saved = await request(app).get(`/api${url}`).expect(200);
  assert.strictEqual(saved.body.title, 'Changed');
  await post(`${url}/delete`).expect(303);
  await request(app).get(url).expect(404);
});

test('business rules: 400 for overselling, 409 for a busy venue', async () => {
  await post('/events', { ...valid, ticketsSold: '11' }).expect(400);
  const res = await post('/events', { ...valid, venue: 'barys arena', date: '2027-01-23' }).expect(409);
  assert.match(res.text, /already has an event/);
});

test('user input is escaped', async () => {
  const created = await post('/events', { ...valid, date: '2027-08-01', title: '<script>alert(1)</script>' }).expect(303);
  const res = await request(app).get(created.headers.location).expect(200);
  assert.ok(!res.text.includes('<script>alert(1)'));
  assert.match(res.text, /&lt;script&gt;/);
});

test('all pages answer 200', async () => {
  const id = '00000000-0000-4000-8000-000000000001';
  for (const url of ['/', '/about', '/events', '/events/new', `/events/${id}`, `/events/${id}/edit`, '/calculator']) {
    await request(app).get(url).expect(200);
  }
  await request(app).get('/calculator?quantity=0').expect(400);
});

const fs = require('fs/promises');
const path = require('path');

const file = () => process.env.DATA_FILE || path.join(__dirname, '..', 'data', 'books.json');

let queue = Promise.resolve(); // serializes writes so concurrent requests don't clobber the file
const withLock = (fn) => {
  const run = queue.then(fn);
  queue = run.catch(() => {});
  return run;
};

async function readAll() {
  try {
    return JSON.parse(await fs.readFile(file(), 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

const writeAll = (items) => fs.writeFile(file(), JSON.stringify(items, null, 2));

async function findAll() {
  return readAll();
}

async function findById(id) {
  return (await readAll()).find((b) => b.id === id) || null;
}

function insert(item) {
  return withLock(async () => {
    const all = await readAll();
    all.push(item);
    await writeAll(all);
    return item;
  });
}

function update(id, patch) {
  return withLock(async () => {
    const all = await readAll();
    const i = all.findIndex((b) => b.id === id);
    if (i === -1) return null;
    all[i] = { ...all[i], ...patch };
    await writeAll(all);
    return all[i];
  });
}

function remove(id) {
  return withLock(async () => {
    const all = await readAll();
    const i = all.findIndex((b) => b.id === id);
    if (i === -1) return false;
    all.splice(i, 1);
    await writeAll(all);
    return true;
  });
}

module.exports = { findAll, findById, insert, update, remove };

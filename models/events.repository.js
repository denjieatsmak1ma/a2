const fs = require('node:fs/promises');
const path = require('node:path');

const FILE = process.env.DATA_FILE || path.join(__dirname, '..', 'data', 'events.json');

let queue = Promise.resolve();

async function findAll() {
  try {
    return JSON.parse(await fs.readFile(FILE, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

async function findById(id) {
  const events = await findAll();
  return events.find((event) => event.id === id);
}

function transaction(change) {
  const result = queue.then(async () => {
    const events = await findAll();
    const value = change(events);
    const temp = `${FILE}.tmp`;
    await fs.writeFile(temp, JSON.stringify(events, null, 2));
    await fs.rename(temp, FILE);
    return value;
  });
  queue = result.catch(() => {});
  return result;
}

module.exports = { findAll, findById, transaction };

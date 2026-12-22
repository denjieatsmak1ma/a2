const crypto = require('node:crypto');
const repository = require('../models/events.repository');
const HttpError = require('../errors/http-error');

const TEXT_FIELDS = ['title', 'venue', 'description'];

async function list({ q, category, sort = 'date', order = 'asc' } = {}) {
  let events = await repository.findAll();

  if (q) {
    const needle = q.toLowerCase();
    events = events.filter((event) =>
      TEXT_FIELDS.some((field) => (event[field] || '').toLowerCase().includes(needle)));
  }
  if (category) {
    events = events.filter((event) => event.category === category);
  }

  const direction = order === 'desc' ? -1 : 1;
  return events.sort((a, b) => {
    const result = typeof a[sort] === 'number' ? a[sort] - b[sort] : a[sort].localeCompare(b[sort]);
    return result * direction;
  });
}

function paginate(items, page = 1, limit = 6) {
  const pages = Math.max(1, Math.ceil(items.length / limit));
  return { items: items.slice((page - 1) * limit, page * limit), page, pages, total: items.length };
}

function getById(id) {
  return repository.findById(id);
}

function checkRules(events, data, ownId) {
  if (data.ticketsSold > data.capacity) {
    const message = 'Tickets sold cannot be greater than capacity';
    throw new HttpError(400, message, { ticketsSold: message });
  }
  const busy = events.some((event) => event.id !== ownId
    && event.date === data.date
    && event.venue.toLowerCase() === data.venue.toLowerCase());
  if (busy) {
    const message = 'This venue already has an event on this date';
    throw new HttpError(409, message, { venue: message });
  }
}

function create(data) {
  return repository.transaction((events) => {
    checkRules(events, data);
    const now = new Date().toISOString();
    const event = { id: crypto.randomUUID(), ...data, createdAt: now, updatedAt: now };
    events.push(event);
    return event;
  });
}

function findIndex(events, id) {
  const index = events.findIndex((event) => event.id === id);
  if (index === -1) throw new HttpError(404, 'Event not found');
  return index;
}

function update(id, data) {
  return repository.transaction((events) => {
    const index = findIndex(events, id);
    checkRules(events, data, id);
    events[index] = { ...events[index], ...data, updatedAt: new Date().toISOString() };
    return events[index];
  });
}

function remove(id) {
  return repository.transaction((events) => {
    events.splice(findIndex(events, id), 1);
  });
}

module.exports = { list, paginate, getById, create, update, remove };

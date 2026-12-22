const service = require('../services/events.service');
const schemas = require('../services/events.schema');

const MESSAGES = { created: 'Event created', updated: 'Event updated', deleted: 'Event deleted' };

function formData(event) {
  return {
    heading: event ? 'Edit event' : 'New event',
    action: event ? `/events/${event.id}` : '/events',
    schema: schemas.eventSchema,
    categories: schemas.CATEGORIES,
  };
}

function createFormContext(req, res, next) {
  res.locals.form = { view: 'events/form', source: 'body', data: formData() };
  next();
}

function editFormContext(req, res, next) {
  res.locals.form = { view: 'events/form', source: 'body', data: formData(req.item) };
  next();
}

async function list(req, res) {
  const query = req.valid;
  const events = await service.list(query);
  const result = service.paginate(events, query.page, query.limit);

  const pageLink = (page) => `/events?${new URLSearchParams({ ...query, page })}`;

  res.render('events/list', {
    ...result,
    query,
    pageLink,
    categories: schemas.CATEGORIES,
    sortFields: schemas.SORT_FIELDS,
    orders: schemas.ORDERS,
    message: MESSAGES[req.query.msg],
  });
}

function newForm(req, res) {
  res.render('events/form', { ...formData(), values: {}, errors: {} });
}

function show(req, res) {
  res.render('events/show', { event: req.item, message: MESSAGES[req.query.msg] });
}

function editForm(req, res) {
  res.render('events/form', { ...formData(req.item), values: req.item, errors: {} });
}

async function create(req, res) {
  const event = await service.create(req.valid);
  res.redirect(303, `/events/${event.id}?msg=created`);
}

async function update(req, res) {
  await service.update(req.item.id, req.valid);
  res.redirect(303, `/events/${req.item.id}?msg=updated`);
}

async function remove(req, res) {
  await service.remove(req.item.id);
  res.redirect(303, '/events?msg=deleted');
}

async function apiList(req, res) {
  res.json(await service.list(req.valid));
}

function apiShow(req, res) {
  res.json(req.item);
}

module.exports = {
  createFormContext, editFormContext,
  list, newForm, show, editForm, create, update, remove,
  apiList, apiShow,
};

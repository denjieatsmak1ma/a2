const service = require('../services/events.service');
const HttpError = require('../errors/http-error');

async function loadItem(req, res, next) {
  const event = await service.getById(req.params.id);
  if (!event) throw new HttpError(404, 'Event not found');
  req.item = event;
  next();
}

module.exports = loadItem;

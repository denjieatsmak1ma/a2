const service = require('../services/items.service');

// Used on every /:id route. Throws 404 (HttpError) when missing;
// Express 5 forwards the rejected promise to the error handler.
module.exports = async function loadItem(req, res, next) {
  const item = await service.getById(req.params.id);
  req.item = item;
  res.locals.item = item;
  next();
};

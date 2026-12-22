const HttpError = require('../errors/http-error');

function notFound(req, res, next) {
  next(new HttpError(404, `The page "${req.path}" does not exist`));
}

module.exports = notFound;

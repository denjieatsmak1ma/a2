const { HttpError } = require('../lib/errors');

module.exports = (req, res, next) => {
  next(new HttpError(404, `Cannot ${req.method} ${req.originalUrl}`));
};

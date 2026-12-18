const { validateObject } = require('../lib/validation');
const { HttpError } = require('../lib/errors');

// validate(schema) -> middleware. Puts cleaned values in req.validated.
module.exports = function validate(schema) {
  return (req, res, next) => {
    const { values, errors } = validateObject(schema, req.body || {});
    if (Object.keys(errors).length) {
      return next(new HttpError(400, 'Please fix the highlighted fields', errors));
    }
    req.validated = values;
    next();
  };
};

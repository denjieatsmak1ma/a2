// Four parameters: this is how Express recognizes an error handler.
// It must be registered after all routes so errors from them reach it.
module.exports = function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  const status = [400, 404, 409].includes(err.status) ? err.status : 500;
  if (status === 500) console.error(err.stack);
  const message = status === 500 ? 'Something went wrong on our side' : err.message;
  const isApi = /^\/api(\/|\?|$)/.test(req.originalUrl);

  if (isApi) {
    const body = { error: status === 500 ? 'InternalServerError' : err.name, message };
    if (err.fields) body.fields = err.fields;
    return res.status(status).json(body);
  }
  if (err.fields && req.formContext) {
    return res.status(status).render(req.formContext.view, {
      ...req.formContext.locals,
      item: req.body,
      errors: err.fields,
      error: message
    });
  }
  res.status(status).render('error', { title: `Error ${status}`, status, message });
};

const NAMES = {
  400: 'ValidationError',
  404: 'NotFound',
  409: 'Conflict',
  413: 'PayloadTooLarge',
  500: 'ServerError',
};

function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) console.error(err.stack);
  const message = status === 500 ? 'Something went wrong on the server' : err.message;
  const details = status === 500 ? {} : err.details || {};

  res.status(status);

  if (req.originalUrl.startsWith('/api/')) {
    return res.json({ error: NAMES[status] || 'RequestError', message, details });
  }

  const form = res.locals.form;
  if (form && (status === 400 || status === 409)) {
    return res.render(form.view, { ...form.data, values: req[form.source] ?? {}, errors: details });
  }

  res.render('error', { status, message, details });
}

module.exports = errorHandler;

const MESSAGES = { created: 'Book created', updated: 'Book updated', deleted: 'Book deleted' };

module.exports = (req, res, next) => {
  const key = typeof req.query.msg === 'string' ? req.query.msg : '';
  res.locals.flash = Object.hasOwn(MESSAGES, key) ? MESSAGES[key] : null;
  next();
};

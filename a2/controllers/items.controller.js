const service = require('../services/items.service');

// ---- HTML pages ----
exports.listPage = async (req, res) => {
  const { items, total, pages, opts } = await service.list(req.query, { defaultLimit: 8 });
  const active = Object.fromEntries(
    Object.entries({ q: opts.q, genre: opts.genre, sort: opts.sort, order: opts.order }).filter(([, v]) => v)
  );
  res.render('books/list', { title: 'Books', items, total, pages, opts, active, sortFields: service.SORT_FIELDS });
};

exports.newForm = (req, res) => {
  res.render('books/form', { title: 'New book', action: '/books', isNew: true, item: {}, errors: {}, error: null });
};

exports.create = async (req, res) => {
  const item = await service.create(req.validated);
  res.redirect(303, `/books/${item.id}?msg=created`);
};

exports.show = (req, res) => {
  res.render('books/show', { title: req.item.title });
};

exports.editForm = (req, res) => {
  res.render('books/form', {
    title: `Edit: ${req.item.title}`, action: `/books/${req.item.id}`, isNew: false,
    item: req.item, errors: {}, error: null
  });
};

exports.update = async (req, res) => {
  await service.update(req.item.id, req.validated);
  res.redirect(303, `/books/${req.item.id}?msg=updated`);
};

exports.remove = async (req, res) => {
  await service.remove(req.item.id);
  res.redirect(303, '/books?msg=deleted');
};

// ---- JSON endpoints (same service, different response format) ----
exports.apiList = async (req, res) => {
  const { items } = await service.list(req.query);
  res.json(items);
};

exports.apiShow = (req, res) => res.json(req.item);

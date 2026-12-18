const router = require('express').Router();
const c = require('../controllers/items.controller');
const validate = require('../middlewares/validate');
const loadItem = require('../middlewares/load-item');
const formContext = require('../middlewares/form-context');
const { bookSchema } = require('../models/items.schema');

const createCtx = formContext(() => ({ title: 'New book', action: '/books', isNew: true }));
const editCtx = formContext((req) => ({ title: `Edit: ${req.item.title}`, action: `/books/${req.item.id}`, isNew: false }));

router.get('/', c.listPage);
router.get('/new', c.newForm); // must stay above /:id
router.post('/', createCtx, validate(bookSchema), c.create);
router.get('/:id', loadItem, c.show);
router.get('/:id/edit', loadItem, c.editForm);
router.post('/:id', loadItem, editCtx, validate(bookSchema), c.update);
router.post('/:id/delete', loadItem, c.remove);

module.exports = router;

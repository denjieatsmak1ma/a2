const { Router } = require('express');
const controller = require('../controllers/events.controller');
const validate = require('../middlewares/validate');
const loadItem = require('../middlewares/load-item');
const { eventSchema, pageSchema } = require('../services/events.schema');

const router = Router();

router.get('/', validate(pageSchema, 'query'), controller.list);
router.get('/new', controller.newForm);
router.post('/', controller.createFormContext, validate(eventSchema), controller.create);
router.get('/:id', loadItem, controller.show);
router.get('/:id/edit', loadItem, controller.editForm);
router.post('/:id', loadItem, controller.editFormContext, validate(eventSchema), controller.update);
router.post('/:id/delete', loadItem, controller.remove);

module.exports = router;

const { Router } = require('express');
const events = require('../controllers/events.controller');
const calculator = require('../controllers/calculator.controller');
const validate = require('../middlewares/validate');
const loadItem = require('../middlewares/load-item');
const { filterSchema } = require('../services/events.schema');
const { calculatorSchema } = require('../services/calculator.schema');

const router = Router();

router.get('/events', validate(filterSchema, 'query'), events.apiList);
router.get('/events/:id', loadItem, events.apiShow);
router.get('/calculate', validate(calculatorSchema, 'query'), calculator.api);

module.exports = router;

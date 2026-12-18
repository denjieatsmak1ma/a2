const router = require('express').Router();
const items = require('../controllers/items.controller');
const calculator = require('../controllers/calculator.controller');
const loadItem = require('../middlewares/load-item');

router.get('/books', items.apiList);
router.get('/books/:id', loadItem, items.apiShow);
router.get('/calculate', calculator.api);

module.exports = router;

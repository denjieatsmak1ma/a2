const { Router } = require('express');
const controller = require('../controllers/calculator.controller');
const validate = require('../middlewares/validate');
const { calculatorSchema } = require('../services/calculator.schema');

const router = Router();

router.get('/', controller.emptyForm, controller.formContext,
  validate(calculatorSchema, 'query'), controller.show);

module.exports = router;

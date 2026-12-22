const { calculate } = require('../lib/calculator');
const { BUYER_TYPES, calculatorSchema } = require('../services/calculator.schema');

const viewData = { schema: calculatorSchema, buyerTypes: BUYER_TYPES };

function formContext(req, res, next) {
  res.locals.form = { view: 'calculator', source: 'query', data: { ...viewData, result: null } };
  next();
}

function emptyForm(req, res, next) {
  if (Object.keys(req.query).length > 0) return next();
  res.render('calculator', { ...viewData, values: {}, errors: {}, result: null });
}

function show(req, res) {
  res.render('calculator', { ...viewData, values: req.query, errors: {}, result: calculate(req.valid) });
}

function api(req, res) {
  res.json({ input: req.valid, result: calculate(req.valid) });
}

module.exports = { formContext, emptyForm, show, api };

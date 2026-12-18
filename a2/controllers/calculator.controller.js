const { calculate, OPERATIONS } = require('../lib/calculator');
const { HttpError } = require('../lib/errors');

function compute(query) {
  const a = Number(query.a);
  const b = Number(query.b);
  if (query.a === undefined || query.b === undefined || query.op === undefined || query.a === '' || query.b === '') {
    throw new HttpError(400, 'Parameters a, op and b are required');
  }
  try {
    return calculate(a, query.op, b);
  } catch (err) {
    throw new HttpError(400, err.message);
  }
}

exports.page = (req, res) => {
  const base = { title: 'Calculator', operations: OPERATIONS, input: req.query, result: null, error: null };
  if (Object.keys(req.query).length === 0) return res.render('calculator', base);
  try {
    res.render('calculator', { ...base, result: compute(req.query) });
  } catch (err) {
    res.status(400).render('calculator', { ...base, error: err.message });
  }
};

exports.api = (req, res) => {
  res.json({ a: Number(req.query.a), op: req.query.op, b: Number(req.query.b), result: compute(req.query) });
};

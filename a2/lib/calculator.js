// Stand-in for the A1 calculator. Replace this file with your own A1 version
// (keep the same exports or adapt controllers/calculator.controller.js).
const OPS = {
  add: (a, b) => a + b,
  sub: (a, b) => a - b,
  mul: (a, b) => a * b,
  div: (a, b) => {
    if (b === 0) throw new RangeError('Division by zero');
    return a / b;
  }
};

function calculate(a, op, b) {
  if (!Number.isFinite(a) || !Number.isFinite(b)) throw new TypeError('Operands must be numbers');
  if (!Object.hasOwn(OPS, op)) throw new TypeError(`Unknown operation "${op}"`);
  return OPS[op](a, b);
}

module.exports = { calculate, OPERATIONS: Object.keys(OPS) };

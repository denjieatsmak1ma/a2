const { test } = require('node:test');
const assert = require('node:assert/strict');
const { calculate } = require('../lib/calculator');

test('basic operations', () => {
  assert.equal(calculate(2, 'add', 3), 5);
  assert.equal(calculate(6, 'div', 3), 2);
});
test('division by zero throws', () => {
  assert.throws(() => calculate(1, 'div', 0), RangeError);
});

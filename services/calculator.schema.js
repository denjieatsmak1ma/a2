const BUYER_TYPES = ['regular', 'student', 'senior'];

const calculatorSchema = {
  basePrice: { type: 'number', required: true, min: 0, max: 1000000 },
  quantity: { type: 'integer', required: true, min: 1, max: 1000 },
  buyerType: { type: 'enum', required: true, values: BUYER_TYPES },
  daysBefore: { type: 'integer', required: true, min: 0, max: 3650 },
};

module.exports = { BUYER_TYPES, calculatorSchema };

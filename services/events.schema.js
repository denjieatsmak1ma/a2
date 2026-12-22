const CATEGORIES = ['concert', 'sport', 'theatre', 'conference', 'festival'];
const SORT_FIELDS = ['date', 'title', 'basePrice'];
const ORDERS = ['asc', 'desc'];

const eventSchema = {
  title: { type: 'string', required: true, min: 2, max: 200 },
  category: { type: 'enum', required: true, values: CATEGORIES },
  venue: { type: 'string', required: true, min: 2, max: 100 },
  date: { type: 'date', required: true },
  basePrice: { type: 'number', required: true, min: 0, max: 1000000 },
  capacity: { type: 'integer', required: true, min: 1, max: 100000 },
  ticketsSold: { type: 'integer', required: true, min: 0, max: 100000 },
  description: { type: 'string', max: 1000 },
};

const filterSchema = {
  q: { type: 'string', max: 200 },
  category: { type: 'enum', values: CATEGORIES },
  sort: { type: 'enum', values: SORT_FIELDS, strict: true },
  order: { type: 'enum', values: ORDERS, strict: true },
};

const pageSchema = {
  ...filterSchema,
  page: { type: 'integer', min: 1, max: 100000 },
  limit: { type: 'integer', min: 1, max: 50 },
};

module.exports = { CATEGORIES, SORT_FIELDS, ORDERS, eventSchema, filterSchema, pageSchema };

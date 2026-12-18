const GENRES = ['fiction', 'science', 'history', 'fantasy', 'technology', 'biography'];
const STATUSES = ['available', 'borrowed', 'reserved'];

// One schema used by BOTH create and update.
const bookSchema = {
  title: { type: 'string', required: true, min: 2, max: 200 },
  author: { type: 'string', required: true, min: 2, max: 100 },
  isbn: { type: 'string', required: true, pattern: /^[0-9Xx-]{10,17}$/, patternMessage: 'isbn must be 10-17 characters: digits, X or dashes' },
  genre: { type: 'enum', required: true, values: GENRES },
  year: { type: 'integer', required: true, min: 1400, max: 2100 },
  pages: { type: 'integer', required: true, min: 1, max: 5000 },
  status: { type: 'enum', required: true, values: STATUSES },
  notes: { type: 'string', max: 500 }
};

module.exports = { bookSchema, GENRES, STATUSES };

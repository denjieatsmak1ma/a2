const NAMES = { 400: 'BadRequest', 404: 'NotFound', 409: 'Conflict' };

class HttpError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.name = NAMES[status] || 'Error';
    this.fields = fields; // optional { fieldName: 'message' }
  }
}

module.exports = { HttpError };

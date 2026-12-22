const HttpError = require('../errors/http-error');

function isRealDate(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const date = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text);
}

function checkField(name, raw, rule) {
  if (raw !== undefined && typeof raw !== 'string') {
    return { error: `${name} must be a single value` };
  }
  if (rule.strict && raw === '') {
    return { error: `${name} must be one of: ${rule.values.join(', ')}` };
  }
  const text = (raw ?? '').replaceAll('\r\n', '\n').trim();
  if (text === '') {
    return rule.required ? { error: `${name} is required` } : {};
  }

  switch (rule.type) {
    case 'string':
      if (rule.min !== undefined && text.length < rule.min) {
        return { error: `${name} must have at least ${rule.min} characters` };
      }
      if (rule.max !== undefined && text.length > rule.max) {
        return { error: `${name} must have at most ${rule.max} characters` };
      }
      return { value: text };
    case 'number':
    case 'integer': {
      const number = Number(text);
      if (!Number.isFinite(number)) return { error: `${name} must be a number` };
      if (rule.type === 'integer' && !Number.isInteger(number)) {
        return { error: `${name} must be a whole number` };
      }
      if (rule.min !== undefined && number < rule.min) {
        return { error: `${name} must be at least ${rule.min}` };
      }
      if (rule.max !== undefined && number > rule.max) {
        return { error: `${name} must be at most ${rule.max}` };
      }
      return { value: number };
    }
    case 'date':
      return isRealDate(text) ? { value: text } : { error: `${name} must be a date (YYYY-MM-DD)` };
    case 'enum':
      return rule.values.includes(text)
        ? { value: text }
        : { error: `${name} must be one of: ${rule.values.join(', ')}` };
    default:
      throw new Error(`Unknown type in schema: ${rule.type}`);
  }
}

function validate(schema, source = 'body') {
  return (req, res, next) => {
    const input = req[source] ?? {};
    const values = {};
    const errors = {};

    for (const [name, rule] of Object.entries(schema)) {
      const { value, error } = checkField(name, input[name], rule);
      if (error) errors[name] = error;
      else if (value !== undefined) values[name] = value;
    }

    if (Object.keys(errors).length > 0) {
      return next(new HttpError(400, 'Validation failed', errors));
    }
    req.valid = values;
    next();
  };
}

module.exports = validate;

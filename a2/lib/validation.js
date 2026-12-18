// Pure validation helpers: no req/res, reused by middleware and services.
function isEmpty(raw) {
  return raw === undefined || raw === null || (typeof raw === 'string' && raw.trim() === '');
}

function checkField(rule, raw) {
  const label = rule.label || 'This field';
  if (isEmpty(raw)) {
    return rule.required ? { error: `${label} is required` } : { value: undefined };
  }
  switch (rule.type) {
    case 'string': {
      if (typeof raw !== 'string') return { error: `${label} must be text` };
      const value = raw.trim();
      if (rule.min !== undefined && value.length < rule.min) return { error: `${label} must be at least ${rule.min} characters` };
      if (rule.max !== undefined && value.length > rule.max) return { error: `${label} must be at most ${rule.max} characters` };
      if (rule.pattern && !rule.pattern.test(value)) return { error: rule.patternMessage || `${label} has an invalid format` };
      return { value };
    }
    case 'number':
    case 'integer': {
      const value = typeof raw === 'number' ? raw : Number(String(raw).trim());
      if (!Number.isFinite(value)) return { error: `${label} must be a number` };
      if (rule.type === 'integer' && !Number.isInteger(value)) return { error: `${label} must be a whole number` };
      if (rule.min !== undefined && value < rule.min) return { error: `${label} must be at least ${rule.min}` };
      if (rule.max !== undefined && value > rule.max) return { error: `${label} must be at most ${rule.max}` };
      return { value };
    }
    case 'date': {
      const s = String(raw).trim();
      const d = new Date(s);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== s) {
        return { error: `${label} must be a valid date (YYYY-MM-DD)` };
      }
      return { value: s };
    }
    case 'enum': {
      const s = String(raw).trim();
      if (!rule.values.includes(s)) return { error: `${label} must be one of: ${rule.values.join(', ')}` };
      return { value: s };
    }
    default:
      return { error: `Unknown rule type "${rule.type}"` };
  }
}

// Returns { values, errors } and collects ALL errors, not just the first.
function validateObject(schema, input) {
  const values = {};
  const errors = {};
  for (const [name, rule] of Object.entries(schema)) {
    const result = checkField({ label: name, ...rule }, input[name]);
    if (result.error) errors[name] = result.error;
    else if (result.value !== undefined) values[name] = result.value;
  }
  return { values, errors };
}

module.exports = { validateObject, checkField };

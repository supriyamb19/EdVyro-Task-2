'use strict';
const DOMAINS = ["Cloud Computing", "Content Writing", "Cyber Security", "Data Analytics", "Digital Marketing", "Full Stack Development", "Python Development", "UI/UX"];
const MODES = ['Remote', 'Hybrid', 'On-site'];
const FIELDS = ['id', 'title', 'domain', 'mode', 'location', 'skills', 'openings', 'duration_weeks', 'apply_by', 'applications_open', 'summary', 'team', 'organisation'];
const REQUIRED = ['id', 'title', 'domain', 'mode', 'location', 'skills', 'openings', 'duration_weeks', 'apply_by'];
function isRealDate(text) {
  if (typeof text !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const d = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === text;
}
function validateInternship(body, { partial = false } = {}) {
  if (body === null || typeof body !== 'object' || Array.isArray(body))
    return [{ field: 'body', message: 'Send a JSON object' }];
  const errors = [];
  const has = (f) => Object.prototype.hasOwnProperty.call(body, f);
  for (const key of Object.keys(body)) {
    if (!FIELDS.includes(key)) errors.push({ field: key, message: 'Unknown field' });
  }
  if (!partial) for (const f of REQUIRED) if (!has(f)) errors.push({ field: f, message: 'Required' });
  const add = (field, message) => errors.push({ field, message });
  const str = (field, min, max) => {
    if (!has(field)) return;
    const value = body[field];
    if (typeof value !== 'string' || value.trim().length < min || value.trim().length > max)
      add(field, `Must be a string of ${min}-${max} characters`);
  };
  if (has('id')) {
    if (partial) add('id', 'The id cannot be changed');
    else if (typeof body.id !== 'string' || !/^INT-\d{3,}$/.test(body.id)) add('id', 'Must start with INT- followed by at least 3 digits');
  }
  str('title', 3, 80);
  if (has('domain') && !DOMAINS.includes(body.domain)) add('domain', `Must be one of: ${DOMAINS.join(', ')}`);
  if (has('mode') && !MODES.includes(body.mode)) add('mode', `Must be one of: ${MODES.join(', ')}`);
  str('location', 2, 60);
  if (has('skills')) {
    if (!Array.isArray(body.skills) || body.skills.length < 1 || body.skills.length > 8 ||
        body.skills.some((s) => typeof s !== 'string' || s.trim().length < 1 || s.trim().length > 30))
      add('skills', 'Must be an array of 1-8 strings, each 1-30 characters');
  }
  for (const [field, min, max] of [['openings', 1, 50], ['duration_weeks', 1, 26]]) {
    if (has(field) && (!Number.isInteger(body[field]) || body[field] < min || body[field] > max))
      add(field, `Must be a whole number from ${min} to ${max}`);
  }
  if (has('apply_by') && !isRealDate(body.apply_by)) add('apply_by', 'Must be a real date in YYYY-MM-DD format');
  if (has('applications_open') && typeof body.applications_open !== 'boolean') add('applications_open', 'Must be true or false');
  for (const field of ['summary', 'team', 'organisation']) {
    if (has(field) && (typeof body[field] !== 'string' || body[field].length > 300))
      add(field, 'Must be a string of at most 300 characters');
  }
  return errors;
}
module.exports = { validateInternship, isRealDate, DOMAINS, MODES, FIELDS };

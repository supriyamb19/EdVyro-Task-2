'use strict';
const express = require('express');
const { validateInternship } = require('./validate');
const { toRow, COLUMNS } = require('./db');

const PAGE_SIZE_DEFAULT = 10;
const PAGE_SIZE_MAX = 50;

function ok(res, data, extra = {}, code = 200) {
  return res.status(code).json({ status: 'ok', data, ...extra });
}
function fail(res, code, errorCode, message, details) {
  const error = { code: errorCode, message };
  if (details && details.length) error.details = details;
  return res.status(code).json({ status: 'error', error });
}
function toApi(row) {
  return { ...row, skills: JSON.parse(row.skills), applications_open: row.applications_open === 1 };
}
function createApp(db) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '20kb' }));
  app.get('/api/health', (req, res) => ok(res, { uptime_s: Math.round(process.uptime()) }));

  app.get('/api/internships', (req, res) => {
    const rawPage = req.query.page ?? '1';
    const rawSize = req.query.pageSize ?? String(PAGE_SIZE_DEFAULT);
    const errors = [];
    if (!/^\d+$/.test(String(rawPage)) || Number(rawPage) < 1)
      errors.push({ field: 'page', message: 'Must be a whole number greater than or equal to 1' });
    if (!/^\d+$/.test(String(rawSize)) || Number(rawSize) < 1 || Number(rawSize) > PAGE_SIZE_MAX)
      errors.push({ field: 'pageSize', message: `Must be a whole number from 1 to ${PAGE_SIZE_MAX}` });
    if (errors.length) return fail(res, 400, 'VALIDATION_ERROR', 'Some query parameters are not valid', errors);

    const page = Number(rawPage);
    const pageSize = Number(rawSize);
    const where = [];
    const params = [];
    if (req.query.q !== undefined && String(req.query.q).trim()) {
      where.push('(title LIKE ? COLLATE NOCASE OR skills LIKE ? COLLATE NOCASE)');
      const term = `%${String(req.query.q).trim()}%`;
      params.push(term, term);
    }
    if (req.query.domain !== undefined && String(req.query.domain) !== '') {
      where.push('domain = ?'); params.push(String(req.query.domain));
    }
    if (req.query.mode !== undefined && String(req.query.mode) !== '') {
      where.push('mode = ?'); params.push(String(req.query.mode));
    }
    const clause = where.length ? ` WHERE ${where.join(' AND ')}` : '';
    const total = db.prepare(`SELECT COUNT(*) AS n FROM internships${clause}`).get(...params).n;
    const rows = db.prepare(`SELECT * FROM internships${clause} ORDER BY id LIMIT ? OFFSET ?`)
      .all(...params, pageSize, (page - 1) * pageSize);
    return ok(res, rows.map(toApi), { pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) } });
  });

  app.get('/api/internships/:id', (req, res) => {
    const row = db.prepare('SELECT * FROM internships WHERE id = ?').get(req.params.id);
    if (!row) return fail(res, 404, 'NOT_FOUND', 'Internship not found');
    return ok(res, toApi(row));
  });

  app.post('/api/internships', (req, res) => {
    const errors = validateInternship(req.body);
    if (errors.length) return fail(res, 400, 'VALIDATION_ERROR', 'Some fields are not valid', errors);
    const exists = db.prepare('SELECT id FROM internships WHERE id = ?').get(req.body.id);
    if (exists) return fail(res, 409, 'CONFLICT', 'An internship with this id already exists');
    const placeholders = COLUMNS.map(() => '?').join(', ');
    db.prepare(`INSERT INTO internships (${COLUMNS.join(', ')}) VALUES (${placeholders})`).run(...toRow(req.body));
    const row = db.prepare('SELECT * FROM internships WHERE id = ?').get(req.body.id);
    res.location(`/api/internships/${req.body.id}`);
    return ok(res, toApi(row), {}, 201);
  });

  app.patch('/api/internships/:id', (req, res) => {
    const existing = db.prepare('SELECT * FROM internships WHERE id = ?').get(req.params.id);
    if (!existing) return fail(res, 404, 'NOT_FOUND', 'Internship not found');
    const errors = validateInternship(req.body, { partial: true });
    if (errors.length) return fail(res, 400, 'VALIDATION_ERROR', 'Some fields are not valid', errors);
    const current = toApi(existing);
    const merged = { ...current, ...req.body, id: req.params.id };
    const mergedErrors = validateInternship(merged);
    if (mergedErrors.length) return fail(res, 400, 'VALIDATION_ERROR', 'Some fields are not valid', mergedErrors);
    const fields = Object.keys(req.body);
    if (fields.length) {
      const assignments = fields.map((field) => `${field} = ?`).join(', ');
      const values = fields.map((field) => {
        if (field === 'skills') return JSON.stringify(merged.skills);
        if (field === 'applications_open') return merged.applications_open ? 1 : 0;
        return merged[field];
      });
      db.prepare(`UPDATE internships SET ${assignments} WHERE id = ?`).run(...values, req.params.id);
    }
    const updated = db.prepare('SELECT * FROM internships WHERE id = ?').get(req.params.id);
    return ok(res, toApi(updated));
  });

  app.delete('/api/internships/:id', (req, res) => {
    const result = db.prepare('DELETE FROM internships WHERE id = ?').run(req.params.id);
    if (result.changes === 0) return fail(res, 404, 'NOT_FOUND', 'Internship not found');
    return res.status(204).end();
  });

  app.use((req, res) => fail(res, 404, 'NOT_FOUND', 'No such route'));
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') return fail(res, 400, 'BAD_JSON', 'The request body is not valid JSON');
    if (err.type === 'entity.too.large') return fail(res, 413, 'TOO_LARGE', 'The request body is too large');
    console.error('Unexpected error:', err.message);
    return fail(res, 500, 'SERVER_ERROR', 'Something went wrong');
  });
  return app;
}
module.exports = { createApp, ok, fail, toApi, PAGE_SIZE_DEFAULT, PAGE_SIZE_MAX, COLUMNS, toRow };

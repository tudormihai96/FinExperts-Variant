'use strict';

const { Router } = require('express');
const crypto = require('crypto');
const { z } = require('zod');
const { pool } = require('../db');
const { requireAuth, requireRole, optionalAuth } = require('../middlewares/auth');

const router = Router();

const ALLOWED_TYPES = ['personal', 'ipotecar', 'refinantare'];
const ALLOWED_STATUS = ['pending', 'in_review', 'approved', 'rejected', 'contacted', 'closed'];

const createSchema = z.object({
  id: z.string().min(1).max(20).optional(),
  name: z.string().min(2).max(255),
  email: z.string().email().max(255),
  phone: z.string().max(50).optional().nullable(),
  type: z.enum(['personal', 'ipotecar', 'refinantare']),
  amount: z.coerce.number().int().positive().max(100000000),
  bank: z.string().max(255).optional().nullable(),
  status: z.enum(ALLOWED_STATUS).optional(),
  message: z.string().max(5000).optional().nullable(),
  brokerId: z.string().max(100).optional().nullable(),
  date: z.string().min(1).max(50).optional(),
  notes: z.array(z.any()).optional(),
});

const patchSchema = z.object({
  status: z.enum(ALLOWED_STATUS).optional(),
  notes: z.array(z.any()).optional(),
  brokerId: z.string().max(100).nullable().optional(),
});

// GET /api/applications - list; public users see nothing; clients see only their own; brokers see assigned; admin sees all
router.get('/applications', optionalAuth, async (req, res) => {
  try {
    const { status, type, email } = req.query;
    const params = [];
    const conditions = [];

    // role-based scoping
    if (!req.user) {
      // require auth to list
      return res.status(401).json({ error: 'Unauthorized' });
    }
    if (req.user.role === 'client') {
      conditions.push(`email = $${params.length + 1}`); params.push(req.user.email);
    } else if (req.user.role === 'broker') {
      conditions.push(`broker_id = $${params.length + 1}`); params.push(req.user.brokerId || '__none__');
    }

    if (status && ALLOWED_STATUS.includes(String(status))) {
      conditions.push(`status = $${params.length + 1}`); params.push(status);
    }
    if (type && ALLOWED_TYPES.includes(String(type))) {
      conditions.push(`type = $${params.length + 1}`); params.push(type);
    }
    if (email && req.user.role === 'super_admin') {
      conditions.push(`email = $${params.length + 1}`); params.push(String(email).toLowerCase());
    }

    let q = 'SELECT * FROM applications';
    if (conditions.length) q += ' WHERE ' + conditions.join(' AND ');
    q += ' ORDER BY created_at DESC LIMIT 500';
    const { rows } = await pool.query(q, params);
    res.json(rows);
  } catch (err) {
    req.log && req.log.error({ err }, 'list applications');
    res.status(500).json({ error: 'Failed to fetch applications' });
  }
});

// POST /api/applications - public (anyone can submit)
router.post('/applications', optionalAuth, async (req, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Date invalide', details: parsed.error.flatten().fieldErrors });
  }
  const d = parsed.data;
  const id = d.id || crypto.randomUUID();
  const date = d.date || new Date().toISOString();
  try {
    const { rows } = await pool.query(
      `INSERT INTO applications (id, name, email, phone, type, amount, bank, status, message, broker_id, date, notes, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,NOW())
       ON CONFLICT (id) DO NOTHING
       RETURNING *`,
      [
        id,
        d.name.trim(),
        d.email.trim().toLowerCase(),
        d.phone || null,
        d.type,
        d.amount,
        d.bank || null,
        d.status || 'pending',
        d.message || null,
        d.brokerId || null,
        date,
        JSON.stringify(d.notes || []),
      ]
    );
    if (rows.length === 0) return res.status(409).json({ error: 'Application ID already exists' });
    res.status(201).json(rows[0]);
  } catch (err) {
    req.log && req.log.error({ err }, 'create application');
    res.status(500).json({ error: 'Failed to create application' });
  }
});

// PATCH /api/applications/:id - update status/notes (broker or admin)
router.patch('/applications/:id', requireAuth, requireRole('super_admin', 'broker'), async (req, res) => {
  const parsed = patchSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Date invalide' });
  const updates = [];
  const params = [];
  let i = 1;
  if (parsed.data.status) { updates.push(`status = $${i++}`); params.push(parsed.data.status); }
  if (parsed.data.notes) { updates.push(`notes = $${i++}`); params.push(JSON.stringify(parsed.data.notes)); }
  if (parsed.data.brokerId !== undefined && req.user.role === 'super_admin') {
    updates.push(`broker_id = $${i++}`); params.push(parsed.data.brokerId || null);
  }
  if (updates.length === 0) return res.status(400).json({ error: 'Nimic de actualizat' });
  params.push(req.params.id);
  try {
    // brokers can only update their own assigned
    let where = `id = $${i}`;
    if (req.user.role === 'broker') {
      where += ` AND broker_id = $${i + 1}`;
      params.push(req.user.brokerId || '__none__');
    }
    const { rows } = await pool.query(
      `UPDATE applications SET ${updates.join(', ')} WHERE ${where} RETURNING *`,
      params
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Cerere inexistenta' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Eroare server' });
  }
});

module.exports = router;

'use strict';

const { Router } = require('express');
const bcrypt = require('bcryptjs');
const { z } = require('zod');
const { pool } = require('../db');
const { publicUser } = require('../lib/auth');
const { requireAuth, requireRole } = require('../middlewares/auth');

const router = Router();

const createUserSchema = z.object({
  email: z.string().email().max(255),
  password: z.string().min(8).max(200),
  name: z.string().min(2).max(120),
  role: z.enum(['super_admin', 'broker', 'client']),
  brokerId: z.string().min(2).max(100).optional().nullable(),
});

const updateUserSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  role: z.enum(['super_admin', 'broker', 'client']).optional(),
  brokerId: z.string().min(2).max(100).nullable().optional(),
  password: z.string().min(8).max(200).optional(),
});

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

// List users (admin only)
router.get('/users', requireAuth, requireRole('super_admin'), async (_req, res) => {
  const { rows } = await pool.query(
    'SELECT id, name, email, role, broker_id, created_at FROM users ORDER BY created_at DESC'
  );
  res.json(rows.map(publicUser));
});

// Create user (admin only)
router.post('/users', requireAuth, requireRole('super_admin'), async (req, res) => {
  const parsed = createUserSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Date invalide', details: parsed.error.flatten().fieldErrors });
  }
  const email = parsed.data.email.trim().toLowerCase();
  try {
    const exists = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (exists.rows.length > 0) return res.status(409).json({ error: 'Email deja folosit' });
    const hash = await bcrypt.hash(parsed.data.password, 12);
    const id = uid();
    const { rows } = await pool.query(
      `INSERT INTO users (id, name, email, password_hash, role, broker_id, created_at)
       VALUES ($1,$2,$3,$4,$5,$6, NOW())
       RETURNING id, name, email, role, broker_id, created_at`,
      [id, parsed.data.name.trim(), email, hash, parsed.data.role, parsed.data.brokerId || null]
    );
    res.status(201).json(publicUser(rows[0]));
  } catch (err) {
    req.log && req.log.error({ err }, 'create user');
    res.status(500).json({ error: 'Eroare server' });
  }
});

// Update user (admin only)
router.patch('/users/:id', requireAuth, requireRole('super_admin'), async (req, res) => {
  const parsed = updateUserSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Date invalide' });
  }
  const updates = [];
  const params = [];
  let i = 1;
  if (parsed.data.name !== undefined) { updates.push(`name = $${i++}`); params.push(parsed.data.name.trim()); }
  if (parsed.data.role !== undefined) { updates.push(`role = $${i++}`); params.push(parsed.data.role); }
  if (parsed.data.brokerId !== undefined) { updates.push(`broker_id = $${i++}`); params.push(parsed.data.brokerId || null); }
  if (parsed.data.password !== undefined) {
    const hash = await bcrypt.hash(parsed.data.password, 12);
    updates.push(`password_hash = $${i++}`); params.push(hash);
  }
  if (updates.length === 0) return res.status(400).json({ error: 'Nimic de actualizat' });
  params.push(req.params.id);
  try {
    const { rows } = await pool.query(
      `UPDATE users SET ${updates.join(', ')} WHERE id = $${i} RETURNING id, name, email, role, broker_id, created_at`,
      params
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Utilizator inexistent' });
    res.json(publicUser(rows[0]));
  } catch (err) {
    req.log && req.log.error({ err }, 'update user');
    res.status(500).json({ error: 'Eroare server' });
  }
});

// Delete user (admin only) - cannot delete self
router.delete('/users/:id', requireAuth, requireRole('super_admin'), async (req, res) => {
  if (req.user.sub === req.params.id) {
    return res.status(400).json({ error: 'Nu te poti sterge pe tine' });
  }
  try {
    const { rowCount } = await pool.query('DELETE FROM users WHERE id = $1', [req.params.id]);
    if (rowCount === 0) return res.status(404).json({ error: 'Utilizator inexistent' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Eroare server' });
  }
});

module.exports = router;

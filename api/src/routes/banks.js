'use strict';

const { Router } = require('express');
const { z } = require('zod');
const { pool } = require('../db');
const { requireAuth, requireRole } = require('../middlewares/auth');

const router = Router();

// Public: list banks (only active). Optional ?featured=true filters to featured only.
router.get('/banks', async (req, res) => {
  try {
    const featuredOnly = String(req.query.featured || '').toLowerCase() === 'true';
    const cond = ['is_active = true'];
    if (featuredOnly) cond.push('is_featured = true');
    const { rows } = await pool.query(
      `SELECT * FROM banks WHERE ${cond.join(' AND ')} ORDER BY display_order ASC, rating DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch banks' });
  }
});

// Public: top N banks by lowest interest rate for given loan type
router.get('/banks/top', async (req, res) => {
  const type = String(req.query.type || 'personal');
  const limit = Math.min(Math.max(parseInt(String(req.query.limit || '3'), 10) || 3, 1), 10);
  const isIpotecar = type === 'ipotecar';
  const col = isIpotecar ? 'rate_ipotecar' : 'rate_personal';
  const featuredCol = isIpotecar ? 'is_featured_ipotecar' : 'is_featured_personal';
  try {
    const { rows } = await pool.query(
      `SELECT * FROM banks WHERE is_active = true AND ${featuredCol} = true
       ORDER BY ${col} ASC, rating DESC LIMIT $1`,
      [limit]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch top banks' });
  }
});

router.get('/banks/:id', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM banks WHERE id = $1', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Bank not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch bank' });
  }
});

// Admin: list ALL banks (active + inactive)
router.get('/admin/banks', requireAuth, requireRole('super_admin'), async (_req, res) => {
  const { rows } = await pool.query('SELECT * FROM banks ORDER BY display_order ASC, rating DESC');
  res.json(rows);
});

const patchSchema = z.object({
  is_active: z.boolean().optional(),
  is_featured: z.boolean().optional(),
  is_featured_personal: z.boolean().optional(),
  is_featured_ipotecar: z.boolean().optional(),
  display_order: z.number().int().optional(),
  rate_personal: z.coerce.number().min(0).max(100).optional(),
  rate_ipotecar: z.coerce.number().min(0).max(100).optional(),
  dae_personal: z.coerce.number().min(0).max(100).optional().nullable(),
  dae_ipotecar: z.coerce.number().min(0).max(100).optional().nullable(),
  rating: z.coerce.number().min(0).max(5).optional(),
  badge: z.string().max(100).nullable().optional(),
  badge_color: z.string().max(50).nullable().optional(),
});

router.patch('/admin/banks/:id', requireAuth, requireRole('super_admin'), async (req, res) => {
  const parsed = patchSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Date invalide', details: parsed.error.flatten().fieldErrors });
  const fields = []; const params = []; let i = 1;
  for (const [k, v] of Object.entries(parsed.data)) {
    fields.push(`${k} = $${i++}`); params.push(v);
  }
  if (fields.length === 0) return res.status(400).json({ error: 'Nimic de actualizat' });
  params.push(req.params.id);
  const { rows } = await pool.query(
    `UPDATE banks SET ${fields.join(', ')} WHERE id = $${i} RETURNING *`, params
  );
  if (rows.length === 0) return res.status(404).json({ error: 'Bank not found' });
  res.json(rows[0]);
});

module.exports = router;

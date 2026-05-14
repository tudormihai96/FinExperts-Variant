'use strict';

const { Router } = require('express');
const { z } = require('zod');
const { pool } = require('../db');
const { requireAuth, requireRole } = require('../middlewares/auth');

const router = Router();

function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }

const createSchema = z.object({
  name: z.string().min(2).max(120),
  role: z.string().max(120).optional().nullable(),
  rating: z.coerce.number().int().min(1).max(5),
  text: z.string().min(5).max(2000),
  avatar_url: z.string().url().max(500).optional().nullable(),
  source: z.enum(['manual', 'google']).optional(),
  is_published: z.boolean().optional(),
  display_order: z.number().int().optional(),
});

const patchSchema = createSchema.partial();

// Public: list published manual testimonials + optionally merge live Google reviews
router.get('/testimonials', async (_req, res) => {
  try {
    const { rows: manual } = await pool.query(
      `SELECT id, name, role, rating, text, avatar_url, source, created_at
       FROM testimonials WHERE is_published = true
       ORDER BY display_order ASC, created_at DESC LIMIT 50`
    );

    // Try to fetch Google reviews if configured
    let google = [];
    try {
      const { rows: settings } = await pool.query(
        'SELECT google_reviews_enabled, google_places_api_key, google_place_id FROM site_settings WHERE id = $1',
        ['main']
      );
      const s = settings[0];
      if (s && s.google_reviews_enabled && s.google_places_api_key && s.google_place_id) {
        const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${encodeURIComponent(s.google_place_id)}&fields=reviews,rating&language=ro&key=${encodeURIComponent(s.google_places_api_key)}`;
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 4000);
        const r = await fetch(url, { signal: ctrl.signal }).then((x) => x.json()).catch(() => null);
        clearTimeout(timer);
        if (r && r.result && Array.isArray(r.result.reviews)) {
          google = r.result.reviews.slice(0, 10).map((g, i) => ({
            id: `g_${i}_${g.time}`,
            name: g.author_name,
            role: g.relative_time_description || null,
            rating: g.rating,
            text: g.text,
            avatar_url: g.profile_photo_url || null,
            source: 'google',
            created_at: new Date((g.time || 0) * 1000).toISOString(),
          }));
        }
      }
    } catch (_e) { /* ignore google errors */ }

    res.json([...manual, ...google]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch testimonials' });
  }
});

// Admin CRUD
router.get('/admin/testimonials', requireAuth, requireRole('super_admin'), async (_req, res) => {
  const { rows } = await pool.query(
    'SELECT * FROM testimonials ORDER BY display_order ASC, created_at DESC'
  );
  res.json(rows);
});

router.post('/admin/testimonials', requireAuth, requireRole('super_admin'), async (req, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Date invalide', details: parsed.error.flatten().fieldErrors });
  const d = parsed.data;
  const id = uid();
  const { rows } = await pool.query(
    `INSERT INTO testimonials (id, name, role, rating, text, avatar_url, source, is_published, display_order)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
    [id, d.name.trim(), d.role || null, d.rating, d.text.trim(), d.avatar_url || null,
     d.source || 'manual', d.is_published !== false, d.display_order ?? 0]
  );
  res.status(201).json(rows[0]);
});

router.patch('/admin/testimonials/:id', requireAuth, requireRole('super_admin'), async (req, res) => {
  const parsed = patchSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Date invalide' });
  const fields = []; const params = []; let i = 1;
  for (const [k, v] of Object.entries(parsed.data)) {
    fields.push(`${k} = $${i++}`); params.push(v);
  }
  if (fields.length === 0) return res.status(400).json({ error: 'Nimic de actualizat' });
  params.push(req.params.id);
  const { rows } = await pool.query(
    `UPDATE testimonials SET ${fields.join(', ')} WHERE id = $${i} RETURNING *`, params
  );
  if (rows.length === 0) return res.status(404).json({ error: 'Testimonial inexistent' });
  res.json(rows[0]);
});

router.delete('/admin/testimonials/:id', requireAuth, requireRole('super_admin'), async (req, res) => {
  const { rowCount } = await pool.query('DELETE FROM testimonials WHERE id = $1', [req.params.id]);
  if (rowCount === 0) return res.status(404).json({ error: 'Testimonial inexistent' });
  res.json({ ok: true });
});

module.exports = router;

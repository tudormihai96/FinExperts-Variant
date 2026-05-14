'use strict';

const { Router } = require('express');
const { z } = require('zod');
const { pool } = require('../db');
const { requireAuth, requireRole } = require('../middlewares/auth');

const router = Router();

// Public-safe fields (no API keys / no analytics secrets)
const PUBLIC_FIELDS = [
  'id', 'ircc_value', 'announcement_active', 'announcement_text', 'announcement_color',
  'maintenance_mode', 'allow_new_registrations', 'footer_note',
  'contact_phone', 'contact_email', 'contact_address', 'office_hours',
  'social_facebook', 'social_instagram', 'social_tiktok', 'social_linkedin',
  'seo_title', 'seo_description', 'seo_keywords', 'hero_slogan', 'hero_subtitle',
  'promo_banner_active', 'promo_banner_text', 'promo_banner_link',
  'google_reviews_enabled', 'testimonials_title', 'testimonials_subtitle',
  'company_name', 'company_tagline', 'hero_cta_primary', 'hero_cta_secondary',
  'about_intro', 'about_mission', 'guides_intro',
  'contact_cta_title', 'contact_cta_text',
  'footer_copyright', 'footer_legal_link', 'footer_anpc_link', 'footer_sol_link',
  'analytics_ga4_id', 'analytics_facebook_pixel',
];

router.get('/settings', async (_req, res) => {
  try {
    const cols = PUBLIC_FIELDS.join(', ');
    const { rows } = await pool.query(
      `SELECT ${cols} FROM site_settings WHERE id = $1`, ['main']
    );
    res.json(rows[0] || { id: 'main' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

router.get('/admin/settings', requireAuth, requireRole('super_admin'), async (_req, res) => {
  const { rows } = await pool.query('SELECT * FROM site_settings WHERE id = $1', ['main']);
  res.json(rows[0] || { id: 'main' });
});

const updateSchema = z.object({
  ircc_value: z.string().max(20).optional(),
  announcement_active: z.boolean().optional(),
  announcement_text: z.string().max(2000).nullable().optional(),
  announcement_color: z.string().max(20).optional(),
  maintenance_mode: z.boolean().optional(),
  allow_new_registrations: z.boolean().optional(),
  footer_note: z.string().max(2000).nullable().optional(),
  contact_phone: z.string().max(50).nullable().optional(),
  contact_email: z.string().email().max(255).nullable().optional(),
  contact_address: z.string().max(500).nullable().optional(),
  office_hours: z.string().max(100).nullable().optional(),
  social_facebook: z.string().url().max(500).nullable().optional(),
  social_instagram: z.string().url().max(500).nullable().optional(),
  social_tiktok: z.string().url().max(500).nullable().optional(),
  social_linkedin: z.string().url().max(500).nullable().optional(),
  seo_title: z.string().max(200).nullable().optional(),
  seo_description: z.string().max(2000).nullable().optional(),
  seo_keywords: z.string().max(500).nullable().optional(),
  hero_slogan: z.string().max(255).nullable().optional(),
  hero_subtitle: z.string().max(2000).nullable().optional(),
  promo_banner_active: z.boolean().optional(),
  promo_banner_text: z.string().max(2000).nullable().optional(),
  promo_banner_link: z.string().max(500).nullable().optional(),
  google_places_api_key: z.string().max(255).nullable().optional(),
  google_place_id: z.string().max(255).nullable().optional(),
  google_reviews_enabled: z.boolean().optional(),
  testimonials_title: z.string().max(200).nullable().optional(),
  testimonials_subtitle: z.string().max(2000).nullable().optional(),
  // Extended content (v4)
  company_name: z.string().max(150).nullable().optional(),
  company_tagline: z.string().max(255).nullable().optional(),
  hero_cta_primary: z.string().max(100).nullable().optional(),
  hero_cta_secondary: z.string().max(100).nullable().optional(),
  about_intro: z.string().max(5000).nullable().optional(),
  about_mission: z.string().max(5000).nullable().optional(),
  guides_intro: z.string().max(2000).nullable().optional(),
  contact_cta_title: z.string().max(255).nullable().optional(),
  contact_cta_text: z.string().max(2000).nullable().optional(),
  footer_copyright: z.string().max(255).nullable().optional(),
  footer_legal_link: z.string().max(500).nullable().optional(),
  footer_anpc_link: z.string().max(500).nullable().optional(),
  footer_sol_link: z.string().max(500).nullable().optional(),
  analytics_ga4_id: z.string().max(50).nullable().optional(),
  analytics_facebook_pixel: z.string().max(50).nullable().optional(),
  chat_widget_script: z.string().max(10000).nullable().optional(),
});

router.put('/admin/settings', requireAuth, requireRole('super_admin'), async (req, res) => {
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Date invalide', details: parsed.error.flatten().fieldErrors });

  // Upsert main row
  await pool.query(`INSERT INTO site_settings (id) VALUES ('main') ON CONFLICT (id) DO NOTHING`);

  const fields = []; const params = []; let i = 1;
  for (const [k, v] of Object.entries(parsed.data)) {
    fields.push(`${k} = $${i++}`); params.push(v);
  }
  if (fields.length === 0) {
    const { rows } = await pool.query('SELECT * FROM site_settings WHERE id = $1', ['main']);
    return res.json(rows[0]);
  }
  params.push('main');
  const { rows } = await pool.query(
    `UPDATE site_settings SET ${fields.join(', ')} WHERE id = $${i} RETURNING *`, params
  );
  res.json(rows[0]);
});

module.exports = router;

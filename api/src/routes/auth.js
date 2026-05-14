'use strict';

const { Router } = require('express');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const rateLimit = require('express-rate-limit');
const { z } = require('zod');
const { pool } = require('../db');
const { signToken, publicUser } = require('../lib/auth');
const { requireAuth } = require('../middlewares/auth');
const { sendMail, passwordResetEmail } = require('../lib/mailer');

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.RATE_LIMIT_AUTH_PER_15MIN || 20),
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Prea multe incercari. Reincearca peste cateva minute.' },
});

const loginSchema = z.object({
  email: z.string().email().max(255),
  password: z.string().min(1).max(200),
});

const registerSchema = z.object({
  email: z.string().email().max(255),
  password: z.string().min(8).max(200),
  name: z.string().min(2).max(120),
});

const resetReqSchema = z.object({
  email: z.string().email().max(255),
});

const resetSchema = z.object({
  token: z.string().min(20).max(200),
  password: z.string().min(8).max(200),
});

function cookieOpts() {
  const secure = process.env.NODE_ENV === 'production' && process.env.COOKIE_SECURE !== 'false';
  return {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    maxAge: 8 * 60 * 60 * 1000,
    path: '/',
  };
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

router.post('/auth/login', authLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Email sau parola invalida' });
  }
  const email = parsed.data.email.trim().toLowerCase();
  const password = parsed.data.password;

  try {
    const { rows } = await pool.query(
      'SELECT id, name, email, password_hash, role, broker_id, created_at FROM users WHERE email = $1',
      [email]
    );
    const user = rows[0];
    // Constant-time-ish: always hash compare even if user not found
    const hash = user ? user.password_hash : '$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinval';
    const ok = await bcrypt.compare(password, hash);
    if (!user || !ok) {
      return res.status(401).json({ error: 'Email sau parola incorecta' });
    }
    const token = signToken(user);
    res.cookie('token', token, cookieOpts());
    return res.json({ token, user: publicUser(user) });
  } catch (err) {
    req.log && req.log.error({ err }, 'login error');
    return res.status(500).json({ error: 'Eroare la autentificare' });
  }
});

router.post('/auth/register', authLimiter, async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Date invalide', details: parsed.error.flatten().fieldErrors });
  }
  // Optional: site_settings.allow_new_registrations gate
  try {
    const { rows: settingsRows } = await pool.query('SELECT allow_new_registrations FROM site_settings WHERE id = $1', ['main']);
    if (settingsRows[0] && settingsRows[0].allow_new_registrations === false) {
      return res.status(403).json({ error: 'Inregistrarile noi sunt dezactivate' });
    }
  } catch (_e) { /* ignore */ }

  const email = parsed.data.email.trim().toLowerCase();
  const name = parsed.data.name.trim();
  try {
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'Exista deja un cont cu acest email' });
    }
    const hash = await bcrypt.hash(parsed.data.password, 12);
    const id = uid();
    const { rows } = await pool.query(
      `INSERT INTO users (id, name, email, password_hash, role, broker_id, created_at)
       VALUES ($1, $2, $3, $4, 'client', NULL, NOW())
       RETURNING id, name, email, role, broker_id, created_at`,
      [id, name, email, hash]
    );
    const token = signToken(rows[0]);
    res.cookie('token', token, cookieOpts());
    return res.status(201).json({ token, user: publicUser(rows[0]) });
  } catch (err) {
    req.log && req.log.error({ err }, 'register error');
    return res.status(500).json({ error: 'Eroare la inregistrare' });
  }
});

router.post('/auth/logout', (req, res) => {
  res.clearCookie('token', { path: '/' });
  res.json({ ok: true });
});

router.get('/auth/me', requireAuth, async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, name, email, role, broker_id, created_at FROM users WHERE id = $1',
      [req.user.sub]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Utilizator inexistent' });
    res.json({ user: publicUser(rows[0]) });
  } catch (err) {
    res.status(500).json({ error: 'Eroare server' });
  }
});

// Password reset (token stored in DB)
router.post('/auth/forgot-password', authLimiter, async (req, res) => {
  const parsed = resetReqSchema.safeParse(req.body);
  // Always respond 200 to avoid email enumeration
  if (!parsed.success) return res.json({ ok: true });
  const email = parsed.data.email.trim().toLowerCase();
  try {
    const { rows } = await pool.query('SELECT id, name FROM users WHERE email = $1', [email]);
    if (rows.length === 0) return res.json({ ok: true });
    const user = rows[0];
    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 15 * 60 * 1000);
    await pool.query(
      'INSERT INTO password_resets (token, user_id, expires_at) VALUES ($1, $2, $3) ON CONFLICT (token) DO NOTHING',
      [token, user.id, expires]
    );

    // Send email best-effort (don't block response)
    const appUrl = (process.env.APP_PUBLIC_URL || '').replace(/\/+$/, '');
    if (appUrl) {
      const resetUrl = `${appUrl}/recuperare-parola/${token}`;
      const { subject, html } = passwordResetEmail({ name: user.name, resetUrl });
      sendMail({ to: email, subject, html }).catch(() => { /* logged */ });
    }

    // In dev: return token to caller for testing.
    const expose = process.env.NODE_ENV !== 'production' || process.env.RESET_EXPOSE_TOKEN === 'true';
    res.json({ ok: true, ...(expose ? { token, expiresAt: expires.toISOString() } : {}) });
  } catch (err) {
    req.log && req.log.error({ err }, 'forgot-password error');
    res.json({ ok: true });
  }
});

router.post('/auth/reset-password', authLimiter, async (req, res) => {
  const parsed = resetSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Date invalide' });
  }
  try {
    const { rows } = await pool.query(
      'SELECT user_id, expires_at, used FROM password_resets WHERE token = $1',
      [parsed.data.token]
    );
    const r = rows[0];
    if (!r || r.used || new Date(r.expires_at) < new Date()) {
      return res.status(400).json({ error: 'Token invalid sau expirat' });
    }
    const hash = await bcrypt.hash(parsed.data.password, 12);
    await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [hash, r.user_id]);
    await pool.query('UPDATE password_resets SET used = true WHERE token = $1', [parsed.data.token]);
    res.json({ ok: true });
  } catch (err) {
    req.log && req.log.error({ err }, 'reset-password error');
    res.status(500).json({ error: 'Eroare server' });
  }
});

module.exports = router;

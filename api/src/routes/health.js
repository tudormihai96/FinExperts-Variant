'use strict';

const { Router } = require('express');
const { pool } = require('../db');

const router = Router();

router.get('/healthz', async (_req, res) => {
  try {
    const c = await pool.connect();
    try { await c.query('SELECT 1'); } finally { c.release(); }
    res.json({ ok: true, db: 'connected', ts: new Date().toISOString(), uptime: process.uptime() });
  } catch (err) {
    res.status(500).json({ ok: false, db: 'error', error: err.message || String(err) });
  }
});

module.exports = router;

'use strict';

const { Router } = require('express');
const https = require('https');

const router = Router();
let bnrCache = { rate: null, timestamp: 0, lastFetch: null, date: null };
const BNR_TTL = 60 * 60 * 1000;

function fetchBNRRate() {
  return new Promise((resolve, reject) => {
    const req = https.get('https://www.bnr.ro/nbrfxrates.xml', { timeout: 10000 }, (res) => {
      if (res.statusCode && res.statusCode >= 400) {
        return reject(new Error(`BNR HTTP ${res.statusCode}`));
      }
      let xml = '';
      res.on('data', (c) => { xml += c; });
      res.on('end', () => {
        const m = xml.match(/<Rate\s+currency="EUR"\s*>([^<]+)<\/Rate>/);
        if (!m) return reject(new Error('EUR rate not found'));
        const rate = parseFloat(m[1]);
        const d = xml.match(/<Cube\s+date="([^"]+)"/);
        const date = d ? d[1] : new Date().toISOString().slice(0, 10);
        resolve({ rate, date });
      });
    });
    req.on('timeout', () => { req.destroy(new Error('BNR timeout')); });
    req.on('error', reject);
  });
}

router.get('/bnr', async (_req, res) => {
  try {
    const now = Date.now();
    if (bnrCache.rate && now - bnrCache.timestamp < BNR_TTL) {
      return res.json({ rate: bnrCache.rate, date: bnrCache.date, cached: true, cachedAt: bnrCache.lastFetch });
    }
    const data = await fetchBNRRate();
    bnrCache = { rate: data.rate, timestamp: now, lastFetch: new Date().toISOString(), date: data.date };
    res.json({ ...data, cached: false });
  } catch (err) {
    if (bnrCache.rate) {
      return res.json({ rate: bnrCache.rate, date: bnrCache.date, cached: true, stale: true });
    }
    res.status(503).json({ error: 'BNR temporarily unavailable' });
  }
});

router.post('/bnr/refresh', async (_req, res) => {
  try {
    const data = await fetchBNRRate();
    bnrCache = { rate: data.rate, timestamp: Date.now(), lastFetch: new Date().toISOString(), date: data.date };
    res.json({ success: true, ...data });
  } catch (err) {
    res.status(503).json({ error: 'BNR temporarily unavailable' });
  }
});

module.exports = router;

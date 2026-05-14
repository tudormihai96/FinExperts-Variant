'use strict';

const { Router } = require('express');

const router = Router();

router.use(require('./health'));
router.use(require('./auth'));
router.use(require('./users'));
router.use(require('./bnr'));
router.use(require('./banks'));
router.use(require('./applications'));
router.use(require('./testimonials'));
router.use(require('./settings'));

router.get('/', (_req, res) => {
  res.json({
    name: 'FinExperts API',
    version: '1.0.0',
    endpoints: [
      'GET /api/healthz',
      'POST /api/auth/login',
      'POST /api/auth/register',
      'POST /api/auth/logout',
      'GET  /api/auth/me',
      'POST /api/auth/forgot-password',
      'POST /api/auth/reset-password',
      'GET  /api/users (admin)',
      'POST /api/users (admin)',
      'GET  /api/banks',
      'GET  /api/banks/:id',
      'GET  /api/bnr',
      'POST /api/bnr/refresh',
      'GET  /api/applications',
      'POST /api/applications',
    ],
  });
});

module.exports = router;

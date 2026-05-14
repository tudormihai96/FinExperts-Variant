'use strict';

const { Pool } = require('pg');

if (!process.env.DATABASE_URL && !process.env.PGHOST) {
  console.error('FATAL: DATABASE_URL (or PGHOST/PGUSER/...) must be set');
  process.exit(1);
}

const useSSL = String(process.env.PGSSL || '').toLowerCase() === 'true'
  || String(process.env.DATABASE_SSL || '').toLowerCase() === 'true';

const poolConfig = process.env.DATABASE_URL
  ? { connectionString: process.env.DATABASE_URL }
  : {
      host: process.env.PGHOST,
      port: Number(process.env.PGPORT || 5432),
      user: process.env.PGUSER,
      password: process.env.PGPASSWORD,
      database: process.env.PGDATABASE,
    };

const pool = new Pool({
  ...poolConfig,
  ssl: useSSL ? { rejectUnauthorized: false } : false,
  max: Number(process.env.PG_POOL_MAX || 10),
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 8000,
});

pool.on('error', (err) => {
  // eslint-disable-next-line no-console
  console.error('PostgreSQL Pool Error:', err);
});

module.exports = { pool };

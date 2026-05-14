'use strict';

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const app = require('./app');
const { logger } = require('./lib/logger');
const { runMigrations } = require('./db/migrate');

const port = Number(process.env.PORT || 3000);
if (!Number.isFinite(port) || port <= 0) {
  console.error(`Invalid PORT value: "${process.env.PORT}"`);
  process.exit(1);
}

async function start() {
  try {
    console.log('=== Starting FinExperts Backend ===');
    console.log('NODE_ENV:', process.env.NODE_ENV || 'development');
    console.log('PORT:', port);

    await runMigrations();

    const server = app.listen(port, '0.0.0.0', () => {
      logger.info({ port }, 'Server listening');
    });

    const shutdown = (sig) => {
      logger.info({ sig }, 'Shutting down');
      server.close(() => {
        logger.info('Server closed');
        process.exit(0);
      });
      setTimeout(() => process.exit(1), 10000).unref();
    };
    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();

'use strict';

const pino = require('pino');

const level = process.env.LOG_LEVEL || 'info';

// Note: pino default JSON output works in production. pino-pretty kept optional/devDependency.
let transport;
if (process.env.NODE_ENV !== 'production' && level !== 'silent') {
  try {
    require.resolve('pino-pretty');
    transport = { target: 'pino-pretty', options: { colorize: true, translateTime: 'SYS:HH:MM:ss' } };
  } catch (_e) { /* pino-pretty not installed: fall back to JSON */ }
}

const logger = pino({ level, transport });

module.exports = { logger };

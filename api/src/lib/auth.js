'use strict';

const jwt = require('jsonwebtoken');

function getJwtSecret() {
  const s = process.env.JWT_SECRET || process.env.SESSION_SECRET;
  if (!s || s.length < 16) {
    throw new Error('JWT_SECRET (or SESSION_SECRET) must be set and at least 16 chars long');
  }
  return s;
}

function signToken(user) {
  const payload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    brokerId: user.broker_id || null,
    name: user.name,
  };
  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
    issuer: 'finexperts-api',
  });
}

function verifyToken(token) {
  return jwt.verify(token, getJwtSecret(), { issuer: 'finexperts-api' });
}

function publicUser(u) {
  if (!u) return null;
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    role: u.role,
    brokerId: u.broker_id || null,
    createdAt: u.created_at,
  };
}

module.exports = { signToken, verifyToken, publicUser };

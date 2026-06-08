import bcrypt from 'bcryptjs';
import { config } from '../database/db.js';

const sessions = new Map();

export function createSession() {
  const token = crypto.randomUUID();
  sessions.set(token, { createdAt: Date.now() });
  return token;
}

export function validateSession(token) {
  return sessions.has(token);
}

export function destroySession(token) {
  sessions.delete(token);
}

export async function verifyPassword(password) {
  const { passwordHash } = config.get();
  return bcrypt.compare(password, passwordHash);
}

export async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

export function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token || !validateSession(token)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

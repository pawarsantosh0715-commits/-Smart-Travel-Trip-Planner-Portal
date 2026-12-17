import crypto from 'node:crypto';
import mongoose from 'mongoose';
import User from '../models/User.js';

const TOKEN_SECRET =
  process.env.JWT_SECRET || 'smart_travel_portal_dev_secret_key';
const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

// In-memory fallback store used when MongoDB is not connected (e.g. local dev without DB)
const inMemoryUsers = new Map();

function base64UrlEncode(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(input) {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLength = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLength), 'base64').toString('utf8');
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const keyBuffer = Buffer.from(keyHex, 'hex');
  const derivedBuffer = crypto.scryptSync(password, salt, 64);
  if (keyBuffer.length !== derivedBuffer.length) return false;
  return crypto.timingSafeEqual(keyBuffer, derivedBuffer);
}

export function signAuthToken(user) {
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const now = Math.floor(Date.now() / 1000);
  const payload = base64UrlEncode(
    JSON.stringify({
      sub: String(user.id || user._id),
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      iat: now,
      exp: now + TOKEN_TTL_SECONDS,
    })
  );
  const signature = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(`${header}.${payload}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  return `${header}.${payload}.${signature}`;
}

export function verifyAuthToken(token) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) return null;

  const [header, payload, signature] = parts;
  const expectedSig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(`${header}.${payload}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(base64UrlDecode(payload));
    const now = Math.floor(Date.now() / 1000);
    if (!decoded.exp || decoded.exp < now) return null;
    return decoded;
  } catch {
    return null;
  }
}

function sanitizeUser(user) {
  return {
    id: String(user._id || user.id),
    fullName: user.fullName,
    email: user.email,
    role: user.role || 'customer',
  };
}

function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

export function clearInMemoryUsers() {
  inMemoryUsers.clear();
}

export async function registerUser(req, res, next) {
  try {
    const { fullName, name, email, password, role } = req.body ?? {};
    const resolvedName = String(fullName ?? name ?? '').trim();
    const resolvedEmail = String(email ?? '').trim().toLowerCase();
    const resolvedPassword = String(password ?? '');

    if (!resolvedName) {
      return res.status(400).json({ message: 'Full name is required' });
    }
    if (!resolvedEmail || !resolvedEmail.includes('@')) {
      return res.status(400).json({ message: 'Valid email is required' });
    }
    if (resolvedPassword.length < 6) {
      return res
        .status(400)
        .json({ message: 'Password must be at least 6 characters' });
    }

    const safeRole = role === 'admin' ? 'admin' : 'customer';
    const passwordHash = hashPassword(resolvedPassword);

    if (isDbConnected()) {
      const existing = await User.findOne({ email: resolvedEmail }).lean();
      if (existing) {
        return res.status(409).json({ message: 'Email is already registered' });
      }
      const created = await User.create({
        fullName: resolvedName,
        email: resolvedEmail,
        passwordHash,
        role: safeRole,
      });
      const user = sanitizeUser(created);
      const token = signAuthToken(user);
      return res.status(201).json({ token, user });
    }

    if (inMemoryUsers.has(resolvedEmail)) {
      return res.status(409).json({ message: 'Email is already registered' });
    }
    const created = {
      id: crypto.randomUUID(),
      fullName: resolvedName,
      email: resolvedEmail,
      passwordHash,
      role: safeRole,
    };
    inMemoryUsers.set(resolvedEmail, created);
    const user = sanitizeUser(created);
    const token = signAuthToken(user);
    return res.status(201).json({ token, user });
  } catch (error) {
    return next(error);
  }
}

export async function loginUser(req, res, next) {
  try {
    const resolvedEmail = String(req.body?.email ?? '').trim().toLowerCase();
    const resolvedPassword = String(req.body?.password ?? '');

    if (!resolvedEmail || !resolvedPassword) {
      return res
        .status(400)
        .json({ message: 'Email and password are required' });
    }

    let record = null;
    if (isDbConnected()) {
      record = await User.findOne({ email: resolvedEmail }).lean();
    } else {
      record = inMemoryUsers.get(resolvedEmail) || null;
    }

    if (!record || !verifyPassword(resolvedPassword, record.passwordHash)) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const user = sanitizeUser(record);
    const token = signAuthToken(user);
    return res.json({ token, user });
  } catch (error) {
    return next(error);
  }
}

export function getCurrentUser(req, res) {
  return res.json({ user: req.user });
}

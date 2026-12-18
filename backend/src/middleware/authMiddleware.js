import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import Session from '../models/Session.js';

export function getJwtSecret() {
  return process.env.JWT_SECRET || 'smart_travel_dev_jwt_secret';
}

export function signAuthToken(user, sessionId) {
  const payload = {
    userId: String(user._id),
    email: user.email,
    role: user.role || 'customer',
    fullName: user.fullName,
    ...(sessionId ? { sessionId } : {}),
  };

  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

/**
 * Express middleware to verify Bearer JWT token and attach `req.user`.
 */
export async function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authorization token required' });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({ message: 'Authorization token required' });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());

    if (decoded.sessionId && mongoose.connection.readyState === 1) {
      const session = await Session.findOne({
        sessionId: decoded.sessionId,
        userId: decoded.userId,
      });
      if (session && !session.isActive) {
        return res.status(401).json({ message: 'Session has been ended' });
      }
      if (session) {
        session.lastActiveAt = new Date();
        await session.save().catch(() => {});
      }
    }

    req.user = decoded;
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

/**
 * Role-based authorization guard (e.g. `requireRole('admin')`).
 */
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }
    return next();
  };
}

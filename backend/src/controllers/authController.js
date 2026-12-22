import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Admin from '../models/Admin.js';
import Session from '../models/Session.js';
import { signAuthToken } from '../middleware/authMiddleware.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_ROLES = ['customer', 'admin'];
const BCRYPT_SALT_ROUNDS = 10;

class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

function sanitizeUser(user) {
  return {
    _id: user._id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone ?? null,
    profileImage: user.profileImage ?? '',
    role: user.role,
    createdAt: user.createdAt,
  };
}

function getClientIp(req) {
  const forwardedFor = req.headers['x-forwarded-for'];
  const rawIp =
    (typeof forwardedFor === 'string' && forwardedFor.split(',')[0].trim()) ||
    req.headers['x-real-ip'] ||
    req.ip ||
    req.socket?.remoteAddress ||
    '';
  const normalized = String(rawIp).replace(/^::ffff:/, '').trim();
  if (!normalized) return 'Unknown';
  return normalized === '::1' ? '127.0.0.1' : normalized;
}

async function recordLoginSession(req, user) {
  const sessionId = crypto.randomUUID();
  if (mongoose.connection.readyState === 1 && user?._id) {
    try {
      await Session.updateMany(
        { userId: user._id, isActive: true },
        { $set: { isActive: false, loggedOutAt: new Date() } }
      );
      await Session.create({
        userId: user._id,
        fullName: user.fullName || '',
        email: user.email || '',
        role: user.role || 'customer',
        sessionId,
        ipAddress: getClientIp(req),
        userAgent: String(req.headers['user-agent'] || '').slice(0, 300),
        loginAt: new Date(),
        lastActiveAt: new Date(),
        isActive: true,
      });
    } catch {
      // Do not block authentication if session logging fails
    }
  }
  return sessionId;
}

/**
 * POST /api/auth/register
 * Register a new traveler account with bcrypt password hashing and return a JWT token.
 */
export async function register(req, res, next) {
  try {
    const body = req.body ?? {};
    const rawName = body.fullName ?? body.name;
    const fullName = typeof rawName === 'string' ? rawName.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : undefined;
    const role = body.role ? String(body.role).trim().toLowerCase() : 'customer';

    if (!ALLOWED_ROLES.includes(role)) {
      throw new HttpError(400, `role must be one of: ${ALLOWED_ROLES.join(', ')}`);
    }

    if (!fullName || fullName.length < 2) {
      throw new HttpError(400, 'fullName must be at least 2 characters');
    }
    if (fullName.length > 100) {
      throw new HttpError(400, 'fullName cannot exceed 100 characters');
    }
    if (!email || !EMAIL_REGEX.test(email)) {
      throw new HttpError(400, 'A valid email address is required');
    }
    if (email.length > 120) {
      throw new HttpError(400, 'email cannot exceed 120 characters');
    }
    if (!password || password.length < 6) {
      throw new HttpError(400, 'password must be at least 6 characters');
    }
    if (phone !== undefined && phone.length > 15) {
      throw new HttpError(400, 'phone cannot exceed 15 characters');
    }

    const [existingUser, existingAdmin] = await Promise.all([
      User.findOne({ email }).lean(),
      Admin.findOne({ email }).lean(),
    ]);
    if (existingUser || existingAdmin) {
      throw new HttpError(409, 'An account with this email already exists');
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

    const AccountModel = role === 'admin' ? Admin : User;
    const createdUser = await AccountModel.create({
      fullName,
      email,
      passwordHash,
      ...(phone ? { phone } : {}),
      role,
    });

    const userObj = createdUser.toObject ? createdUser.toObject() : createdUser;
    const sessionId = await recordLoginSession(req, userObj);
    const token = signAuthToken(userObj, sessionId);

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: sanitizeUser(userObj),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/auth/login
 * Authenticate user credentials with bcrypt and return a signed JWT token.
 */
export async function login(req, res, next) {
  try {
    const body = req.body ?? {};
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const requestedRole = body.role ? String(body.role).trim().toLowerCase() : undefined;

    if (requestedRole && !ALLOWED_ROLES.includes(requestedRole)) {
      throw new HttpError(400, `role must be one of: ${ALLOWED_ROLES.join(', ')}`);
    }

    if (!email || !EMAIL_REGEX.test(email)) {
      throw new HttpError(400, 'A valid email address is required');
    }
    if (!password) {
      throw new HttpError(400, 'password is required');
    }

    const [customerAccount, adminAccount] = await Promise.all([
      User.findOne({ email }).lean(),
      Admin.findOne({ email }).lean(),
    ]);
    const user =
      requestedRole === 'admin'
        ? adminAccount || customerAccount
        : customerAccount || adminAccount;

    if (!user) {
      throw new HttpError(401, 'Invalid email or password');
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new HttpError(401, 'Invalid email or password');
    }

    if (requestedRole && user.role !== requestedRole) {
      throw new HttpError(403, `This account is registered as ${user.role}, not ${requestedRole}`);
    }

    const sessionId = await recordLoginSession(req, user);
    const token = signAuthToken(user, sessionId);

    res.json({
      message: 'Login successful',
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/auth/me
 * Return the authenticated user's profile (excluding passwordHash).
 */
export async function getProfile(req, res, next) {
  try {
    const AccountModel = req.user.role === 'admin' ? Admin : User;
    const user = await AccountModel.findById(req.user.userId)
      .select('-passwordHash')
      .lean();

    if (!user) {
      throw new HttpError(404, 'User not found');
    }

    res.json({ user: sanitizeUser(user) });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/auth/me
 * Update the authenticated user's fullName, phone, or profileImage in MongoDB.
 */
export async function updateProfile(req, res, next) {
  try {
    const body = req.body ?? {};
    const updates = {};

    if (body.fullName !== undefined) {
      const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
      if (!fullName || fullName.length < 2) {
        throw new HttpError(400, 'fullName must be at least 2 characters');
      }
      if (fullName.length > 100) {
        throw new HttpError(400, 'fullName cannot exceed 100 characters');
      }
      updates.fullName = fullName;
    }

    if (body.phone !== undefined) {
      const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
      if (phone.length > 15) {
        throw new HttpError(400, 'phone cannot exceed 15 characters');
      }
      updates.phone = phone;
    }

    if (body.profileImage !== undefined) {
      const img = typeof body.profileImage === 'string' ? body.profileImage.trim() : '';
      if (img.length > 1_500_000) {
        throw new HttpError(400, 'Profile image is too large (max ~1MB)');
      }
      if (
        img &&
        !/^(https?:\/\/|data:image\/(png|jpeg|jpg|webp|gif);base64,)/i.test(img)
      ) {
        throw new HttpError(400, 'profileImage must be an image URL or base64 data URI');
      }
      updates.profileImage = img;
    }

    if (Object.keys(updates).length === 0) {
      throw new HttpError(400, 'No valid profile fields provided');
    }

    const AccountModel = req.user.role === 'admin' ? Admin : User;
    const updated = await AccountModel.findByIdAndUpdate(
      req.user.userId,
      { $set: updates },
      { returnDocument: 'after', runValidators: true }
    )
      .select('-passwordHash')
      .lean();

    if (!updated) {
      throw new HttpError(404, 'User not found');
    }

    if (updates.fullName && mongoose.connection.readyState === 1) {
      await Session.updateMany(
        { userId: updated._id, isActive: true },
        { $set: { fullName: updated.fullName } }
      ).catch(() => {});
    }

    res.json({
      message: 'Profile updated successfully',
      user: sanitizeUser(updated),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/auth/verify
 * Verify that the caller's JWT session token is valid.
 */
export function verifySession(req, res) {
  res.json({
    valid: true,
    user: req.user,
  });
}

/**
 * GET /api/auth/sessions
 * Return stored login sessions (with IP address and timestamps) for the authenticated user.
 */
export async function getSessions(req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({
        currentSessionId: req.user.sessionId || null,
        sessions: [],
      });
    }

    const sessions = await Session.find({ userId: req.user.userId })
      .sort({ loginAt: -1 })
      .limit(50)
      .lean();

    res.json({
      currentSessionId: req.user.sessionId || null,
      sessions,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/auth/sessions/:sessionId
 * End a specific stored session for the authenticated user.
 */
export async function revokeSession(req, res, next) {
  try {
    const { sessionId } = req.params;
    if (!sessionId) {
      throw new HttpError(400, 'sessionId is required');
    }

    if (mongoose.connection.readyState !== 1) {
      return res.json({ message: 'Session ended', sessionId });
    }

    const session = await Session.findOneAndUpdate(
      { userId: req.user.userId, sessionId },
      { $set: { isActive: false, loggedOutAt: new Date() } },
      { new: true }
    ).lean();

    if (!session) {
      throw new HttpError(404, 'Session not found');
    }

    res.json({ message: 'Session ended', session });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/auth/logout
 * Mark the current JWT session as ended.
 */
export async function logoutSession(req, res, next) {
  try {
    if (req.user?.sessionId && mongoose.connection.readyState === 1) {
      await Session.findOneAndUpdate(
        { userId: req.user.userId, sessionId: req.user.sessionId },
        { $set: { isActive: false, loggedOutAt: new Date() } }
      );
    }
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
}

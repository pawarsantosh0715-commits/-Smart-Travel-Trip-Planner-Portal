import bcrypt from 'bcryptjs';
import User from '../models/User.js';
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
    role: user.role,
    createdAt: user.createdAt,
  };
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

    const existingUser = await User.findOne({ email }).lean();
    if (existingUser) {
      throw new HttpError(409, 'An account with this email already exists');
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

    const createdUser = await User.create({
      fullName,
      email,
      passwordHash,
      ...(phone ? { phone } : {}),
      role,
    });

    const userObj = createdUser.toObject ? createdUser.toObject() : createdUser;
    const token = signAuthToken(userObj);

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

    const user = await User.findOne({ email }).lean();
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

    const token = signAuthToken(user);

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
    const user = await User.findById(req.user.userId)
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
 * GET /api/auth/verify
 * Verify that the caller's JWT session token is valid.
 */
export function verifySession(req, res) {
  res.json({
    valid: true,
    user: req.user,
  });
}

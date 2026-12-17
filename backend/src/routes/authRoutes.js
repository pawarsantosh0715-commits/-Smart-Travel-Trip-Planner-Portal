import { Router } from 'express';
import {
  register,
  login,
  getProfile,
  verifySession,
} from '../controllers/authController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = Router();

// POST /api/auth/register - create new customer account with bcrypt password hash
router.post('/register', register);

// POST /api/auth/login - verify password and issue JWT session token
router.post('/login', login);

// GET /api/auth/me - fetch authenticated user profile
router.get('/me', authenticateToken, getProfile);

// GET /api/auth/verify - verify active JWT session token
router.get('/verify', authenticateToken, verifySession);

export default router;

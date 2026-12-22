import { Router } from 'express';
import {
  register,
  login,
  getProfile,
  updateProfile,
  verifySession,
  getSessions,
  revokeSession,
  logoutSession,
} from '../controllers/authController.js';
import { authenticateToken, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

// POST /api/auth/register - create new customer account with bcrypt password hash
router.post('/register', register);

// POST /api/auth/login - verify password and issue JWT session token
router.post('/login', login);

// POST /api/auth/logout - mark current session as ended
router.post('/logout', authenticateToken, logoutSession);

// GET /api/auth/me - fetch authenticated user profile
router.get('/me', authenticateToken, getProfile);

// PATCH /api/auth/me - update authenticated user profile (fullName, phone, profileImage)
router.patch('/me', authenticateToken, updateProfile);

// GET /api/auth/verify - verify active JWT session token
router.get('/verify', authenticateToken, verifySession);

// GET /api/auth/sessions - list stored login sessions with IP and timestamps
router.get('/sessions', authenticateToken, getSessions);

// DELETE /api/auth/sessions/:sessionId - end a specific stored session
router.delete('/sessions/:sessionId', authenticateToken, revokeSession);

// GET /api/auth/admin-check - verify admin role access
router.get('/admin-check', authenticateToken, requireRole('admin'), (req, res) => {
  res.json({ ok: true, user: req.user });
});

export default router;

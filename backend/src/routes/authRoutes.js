import { Router } from 'express';
import {
  registerUser,
  loginUser,
  getCurrentUser,
} from '../controllers/authController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/me', requireAuth, getCurrentUser);
router.get('/admin-check', requireAuth, requireRole('admin'), (req, res) => {
  res.json({ ok: true, user: req.user });
});

export default router;

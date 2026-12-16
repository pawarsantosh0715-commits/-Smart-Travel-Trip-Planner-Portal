import { Router } from 'express';
import {
  calculatePricing,
  checkAvailability,
} from '../controllers/pricingController.js';

const router = Router();

// POST /api/pricing/calculate - server-side pricing + availability verification
router.post('/calculate', calculatePricing);

// GET /api/pricing/availability/:packageId - check package availability by date & travelers
router.get('/availability/:packageId', checkAvailability);

export default router;

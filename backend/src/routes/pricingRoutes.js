import { Router } from 'express';
import {
  calculatePricing,
  checkAvailability,
} from '../controllers/pricingController.js';

const router = Router();

// GET & POST /api/pricing/calculate - server-side pricing + availability verification
router.get('/calculate', calculatePricing);
router.post('/calculate', calculatePricing);

// GET /api/pricing/availability/:packageId - check package availability by date & travelers
router.get('/availability/:packageId', checkAvailability);

export default router;

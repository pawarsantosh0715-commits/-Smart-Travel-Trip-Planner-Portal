import { Router } from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import {
  cancelBooking,
  createBooking,
  getBookingByReference,
  getMyBookings,
  payBooking,
} from '../controllers/bookingController.js';

const router = Router();

// All booking routes require an authenticated user
router.use(authenticateToken);

// POST /api/bookings - atomic booking insertion wrapped in a transaction
router.post('/', createBooking);

// GET /api/bookings - list authenticated user's bookings
router.get('/', getMyBookings);

// GET /api/bookings/:referenceOrId - get booking by Booking Reference ID or _id
router.get('/:referenceOrId', getBookingByReference);

// PATCH /api/bookings/:referenceOrId/cancel - cancel booking inside a transaction
router.patch('/:referenceOrId/cancel', cancelBooking);

// PATCH /api/bookings/:referenceOrId/pay - pay for a confirmed booking
router.patch('/:referenceOrId/pay', payBooking);

export default router;

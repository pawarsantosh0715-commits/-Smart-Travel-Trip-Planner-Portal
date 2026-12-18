import { Router } from 'express';
<<<<<<< HEAD
import {
  createAtomicBooking,
  listBookings,
  getBookingByReference,
  cancelBooking,
=======
import { authenticateToken } from '../middleware/authMiddleware.js';
import {
  cancelBooking,
  createBooking,
  getBookingByReference,
  getMyBookings,
>>>>>>> 3f31142665eaa24581f655e5cb905036adfb3410
} from '../controllers/bookingController.js';

const router = Router();

<<<<<<< HEAD
router.post('/', createAtomicBooking);
router.get('/', listBookings);
router.get('/:reference', getBookingByReference);
router.patch('/:reference/cancel', cancelBooking);
=======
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
>>>>>>> 3f31142665eaa24581f655e5cb905036adfb3410

export default router;

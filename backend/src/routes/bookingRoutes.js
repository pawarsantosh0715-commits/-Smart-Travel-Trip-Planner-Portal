import { Router } from 'express';
import {
  createAtomicBooking,
  listBookings,
  getBookingByReference,
  cancelBooking,
} from '../controllers/bookingController.js';

const router = Router();

router.post('/', createAtomicBooking);
router.get('/', listBookings);
router.get('/:reference', getBookingByReference);
router.patch('/:reference/cancel', cancelBooking);

export default router;

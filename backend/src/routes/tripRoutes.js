import { Router } from 'express';
import {
  getTrips,
  getPopularTrips,
  getTripById,
} from '../controllers/tripController.js';

const router = Router();

// GET /api/trips - search, filter by budget/duration, and sort (default: popularity desc)
router.get('/', getTrips);

// GET /api/trips/search - alias for keyword search with optional filters
router.get('/search', getTrips);

// GET /api/trips/popular - trips sorted by popularity (highest first)
router.get('/popular', getPopularTrips);

// GET /api/trips/:id - single trip details with destination, itineraries, and popularity
router.get('/:id', getTripById);

export default router;

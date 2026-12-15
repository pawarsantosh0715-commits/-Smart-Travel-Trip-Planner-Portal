import { Router } from 'express';
import {
  createCustomItinerary,
  listCustomItineraries,
  getPackageItineraryBreakdown,
  getCustomItineraryById,
  updateCustomItinerary,
  deleteCustomItinerary,
} from '../controllers/itineraryController.js';

const router = Router();

// POST /api/itineraries - save a custom day-by-day trip schedule
router.post('/', createCustomItinerary);

// GET /api/itineraries - list saved custom itineraries (with optional userId/packageId)
router.get('/', listCustomItineraries);

// GET /api/itineraries/package/:packageId - default itemized breakdown for a package
router.get('/package/:packageId', getPackageItineraryBreakdown);

// GET /api/itineraries/:id - fetch a saved custom itinerary with itemized breakdown
router.get('/:id', getCustomItineraryById);

// PUT /api/itineraries/:id - update a saved custom itinerary
router.put('/:id', updateCustomItinerary);

// DELETE /api/itineraries/:id - delete a saved custom itinerary
router.delete('/:id', deleteCustomItinerary);

export default router;

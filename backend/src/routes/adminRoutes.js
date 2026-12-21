import { Router } from 'express';
import { authenticateToken, requireRole } from '../middleware/authMiddleware.js';
import {
  getAdminOverview,
  listAccounts,
  createAccount,
  updateAccount,
  deleteAccount,
  listAllBookings,
  updateBookingAdmin,
  deleteBookingAdmin,
  listAllDestinations,
  createDestinationAdmin,
  updateDestinationAdmin,
  deleteDestinationAdmin,
  listAllPackages,
  createPackageAdmin,
  updatePackageAdmin,
  deletePackageAdmin,
  listAllItineraries,
  updateItineraryAdmin,
  deleteItineraryAdmin,
  listAllSessions,
  deleteSessionAdmin,
} from '../controllers/adminController.js';

const router = Router();

// All /api/admin routes require authenticated admin role
router.use(authenticateToken, requireRole('admin'));

router.get('/overview', getAdminOverview);
router.get('/stats', getAdminOverview);

// Users & Admins
router.get('/users', listAccounts);
router.post('/users', createAccount);
router.patch('/users/:id', updateAccount);
router.delete('/users/:id', deleteAccount);

// Bookings
router.get('/bookings', listAllBookings);
router.patch('/bookings/:id', updateBookingAdmin);
router.delete('/bookings/:id', deleteBookingAdmin);

// Destinations
router.get('/destinations', listAllDestinations);
router.post('/destinations', createDestinationAdmin);
router.patch('/destinations/:id', updateDestinationAdmin);
router.delete('/destinations/:id', deleteDestinationAdmin);

// Packages
router.get('/packages', listAllPackages);
router.post('/packages', createPackageAdmin);
router.patch('/packages/:id', updatePackageAdmin);
router.delete('/packages/:id', deletePackageAdmin);

// Itineraries & Sessions
router.get('/itineraries', listAllItineraries);
router.patch('/itineraries/:id', updateItineraryAdmin);
router.delete('/itineraries/:id', deleteItineraryAdmin);
router.get('/sessions', listAllSessions);
router.delete('/sessions/:id', deleteSessionAdmin);

export default router;

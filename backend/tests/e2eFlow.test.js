import { describe, it, before, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Admin from '../src/models/Admin.js';
import Package from '../src/models/Package.js';
import Itinerary from '../src/models/Itinerary.js';
import CustomItinerary from '../src/models/CustomItinerary.js';
import Booking from '../src/models/Booking.js';
import { signAuthToken } from '../src/middleware/authMiddleware.js';

let server;
let baseUrl;

const originals = {
  userFindOne: User.findOne,
  adminFindOne: Admin.findOne,
  packageFindById: Package.findById,
  itineraryFind: Itinerary.find,
  customCreate: CustomItinerary.create,
  bookingAggregate: Booking.aggregate,
  bookingExists: Booking.exists,
  bookingCreate: Booking.create,
  bookingFindById: Booking.findById,
  bookingFindOne: Booking.findOne,
  startSession: mongoose.startSession,
};

function createMockSession() {
  return {
    startTransaction() {},
    async commitTransaction() {},
    async abortTransaction() {},
    async endSession() {},
  };
}

function futureDate(daysAhead = 15) {
  return new Date(Date.now() + daysAhead * 86400000).toISOString().slice(0, 10);
}

async function api(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  const body = await response.json().catch(() => ({}));
  return { status: response.status, body };
}

describe('Day 9 End-to-End QA (Search → Customize Itinerary → Book → Admin Approve → Errors)', () => {
  before(async () => {
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  afterEach(() => {
    User.findOne = originals.userFindOne;
    Admin.findOne = originals.adminFindOne;
    Package.findById = originals.packageFindById;
    Itinerary.find = originals.itineraryFind;
    CustomItinerary.create = originals.customCreate;
    Booking.aggregate = originals.bookingAggregate;
    Booking.exists = originals.bookingExists;
    Booking.create = originals.bookingCreate;
    Booking.findById = originals.bookingFindById;
    Booking.findOne = originals.bookingFindOne;
    mongoose.startSession = originals.startSession;
  });

  it('completes Search → Customize Itinerary → Book → Admin Approve → Cancel journey', async () => {
    const pkgId = new mongoose.Types.ObjectId();
    const userId = new mongoose.Types.ObjectId();
    const adminId = new mongoose.Types.ObjectId();
    const bookingId = new mongoose.Types.ObjectId();

    const mockPkg = {
      _id: pkgId,
      title: 'Goa Coastal Retreat',
      durationDays: 3,
      pricePerPerson: 10000,
      maxGroupSize: 10,
      isAvailable: true,
    };

    const userToken = signAuthToken({
      _id: userId,
      email: 'traveler@e2e.com',
      fullName: 'E2E Traveler',
      role: 'customer',
    });
    const adminToken = signAuthToken({
      _id: adminId,
      email: 'admin@e2e.com',
      fullName: 'E2E Admin',
      role: 'admin',
    });

    // 1. SEARCH destinations
    const searchRes = await api(
      '/api/destinations?q=goa&budget=budget&duration=short&season=Winter'
    );
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.count, 1);
    assert.equal(searchRes.body.destinations[0].name, 'Goa Coastal Escape');

    // 2. CUSTOMIZE ITINERARY
    Package.findById = () => ({ lean: async () => mockPkg });
    CustomItinerary.create = async (doc) => ({
      _id: new mongoose.Types.ObjectId(),
      ...doc,
    });

    const itineraryRes = await api('/api/itineraries', {
      method: 'POST',
      body: JSON.stringify({
        packageId: String(pkgId),
        title: 'Custom Goa Plan',
        travelers: 2,
        hotelTier: 'Deluxe',
        cabAddon: true,
        days: [
          {
            dayNumber: 1,
            activityTitle: 'Fort Aguada & Sunset Cruise',
            mealIncluded: 'Breakfast',
            estimatedCost: 50,
          },
          {
            dayNumber: 2,
            activityTitle: 'Old Goa Heritage Walk',
            mealIncluded: 'All Meals',
            estimatedCost: 30,
          },
        ],
      }),
    });
    assert.equal(itineraryRes.status, 201);
    assert.equal(itineraryRes.body.itemizedBreakdown.totalDays, 2);
    assert.ok(itineraryRes.body.itemizedBreakdown.grandTotal > 0);

    // 3. BOOK (Atomic Transaction)
    let storedBooking = null;
    mongoose.startSession = async () => createMockSession();
    Package.findById = () => ({
      session() {
        return this;
      },
      lean: async () => mockPkg,
    });
    Booking.aggregate = () => ({
      session: async () => [],
    });
    Booking.exists = () => ({
      session: async () => null,
    });
    Booking.create = async (docs) => {
      const doc = Array.isArray(docs) ? docs[0] : docs;
      storedBooking = {
        _id: bookingId,
        ...doc,
        toObject() {
          return { ...this };
        },
        async save() {
          return this;
        },
      };
      return Array.isArray(docs) ? [storedBooking] : storedBooking;
    };

    const bookRes = await api('/api/bookings', {
      method: 'POST',
      headers: { Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({
        packageId: String(pkgId),
        travelDate: futureDate(14),
        numTravelers: 2,
        travelers: [
          { fullName: 'E2E Traveler', age: 29, gender: 'Male', email: 'traveler@e2e.com' },
          { fullName: 'Guest Two', age: 27, gender: 'Female' },
        ],
        hotelTier: 'Deluxe',
        cabAddon: true,
        contactEmail: 'traveler@e2e.com',
        contactPhone: '9876543210',
      }),
    });
    assert.equal(bookRes.status, 201);
    assert.match(bookRes.body.bookingReference, /^ST-\d{8}-[A-Z0-9]{6}$/);

    // 4. ADMIN APPROVE (Traveler blocked with 403, Admin succeeds with 200)
    const blockedApprove = await api(`/api/admin/bookings/${bookingId}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({ bookingStatus: 'Confirmed', paymentStatus: 'Paid' }),
    });
    assert.equal(blockedApprove.status, 403);
    assert.ok(blockedApprove.body.message);

    let findCallCount = 0;
    Booking.findById = () => {
      findCallCount += 1;
      if (findCallCount === 1) return Promise.resolve(storedBooking);
      const chain = {
        populate() {
          return chain;
        },
        lean: async () => storedBooking,
      };
      return chain;
    };

    const approveRes = await api(`/api/admin/bookings/${bookingId}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ bookingStatus: 'Confirmed', paymentStatus: 'Paid' }),
    });
    assert.equal(approveRes.status, 200);
    assert.equal(approveRes.body.booking.bookingStatus, 'Confirmed');
    assert.equal(approveRes.body.booking.paymentStatus, 'Paid');

    // 5. USER CANCEL (Refunded) + double-cancel rejection (409)
    Booking.findOne = () => ({
      session: async () => storedBooking,
    });

    const cancelRes = await api(
      `/api/bookings/${bookRes.body.bookingReference}/cancel`,
      {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${userToken}` },
      }
    );
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.body.booking.bookingStatus, 'Cancelled');
    assert.equal(cancelRes.body.booking.paymentStatus, 'Refund Requested');

    const doubleCancel = await api(
      `/api/bookings/${bookRes.body.bookingReference}/cancel`,
      {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${userToken}` },
      }
    );
    assert.equal(doubleCancel.status, 409);
    assert.match(doubleCancel.body.message, /already cancelled/i);
  });

  it('returns clear, user-friendly JSON error messages across failure scenarios', async () => {
    // Unauthenticated booking -> 401
    const unauthBook = await api('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({}),
    });
    assert.equal(unauthBook.status, 401);
    assert.ok(unauthBook.body.message);

    // Invalid login credentials -> 401
    const hash = await bcrypt.hash('correctpass', 10);
    User.findOne = () => ({
      lean: async () => ({
        _id: new mongoose.Types.ObjectId(),
        email: 'qa@example.com',
        passwordHash: hash,
        role: 'customer',
      }),
    });
    Admin.findOne = () => ({ lean: async () => null });

    const badLogin = await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'qa@example.com', password: 'wrongpass' }),
    });
    assert.equal(badLogin.status, 401);
    assert.equal(badLogin.body.message, 'Invalid email or password');

    // Invalid packageId on itinerary -> 400
    const badItinerary = await api('/api/itineraries', {
      method: 'POST',
      body: JSON.stringify({ packageId: 'not-an-id', days: [] }),
    });
    assert.equal(badItinerary.status, 400);
    assert.ok(badItinerary.body.message);

    // Unknown API route -> 404 JSON
    const missingRoute = await api('/api/does-not-exist');
    assert.equal(missingRoute.status, 404);
    assert.equal(missingRoute.body.message, 'API route not found');
  });
});

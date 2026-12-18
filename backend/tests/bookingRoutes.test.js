import { describe, it, before, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
<<<<<<< HEAD
import app from '../src/app.js';
import { clearInMemoryBookings } from '../src/controllers/bookingController.js';
=======
import mongoose from 'mongoose';
import app from '../src/app.js';
import Booking from '../src/models/Booking.js';
import Package from '../src/models/Package.js';
import { signAuthToken } from '../src/middleware/authMiddleware.js';
>>>>>>> 3f31142665eaa24581f655e5cb905036adfb3410

let server;
let baseUrl;

<<<<<<< HEAD
function futureDateString(daysAhead = 14) {
  const date = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
  return date.toISOString().slice(0, 10);
=======
const originalStartSession = mongoose.startSession;
const originalPackageFindById = Package.findById;
const originalBookingAggregate = Booking.aggregate;
const originalBookingExists = Booking.exists;
const originalBookingCreate = Booking.create;
const originalBookingFind = Booking.find;
const originalBookingFindOne = Booking.findOne;

function createMockSession() {
  const calls = {
    startTransaction: 0,
    commitTransaction: 0,
    abortTransaction: 0,
    endSession: 0,
  };
  return {
    calls,
    startTransaction() {
      calls.startTransaction += 1;
    },
    async commitTransaction() {
      calls.commitTransaction += 1;
    },
    async abortTransaction() {
      calls.abortTransaction += 1;
    },
    async endSession() {
      calls.endSession += 1;
    },
  };
}

function makeAuthHeader(overrides = {}) {
  const token = signAuthToken({
    _id: overrides.userId || new mongoose.Types.ObjectId().toString(),
    email: overrides.email || 'traveler@example.com',
    role: overrides.role || 'customer',
    fullName: overrides.fullName || 'Aarav Patel',
  });
  return { Authorization: `Bearer ${token}` };
>>>>>>> 3f31142665eaa24581f655e5cb905036adfb3410
}

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
<<<<<<< HEAD
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
=======
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
>>>>>>> 3f31142665eaa24581f655e5cb905036adfb3410
  });
  const body = await response.json();
  return { status: response.status, body };
}

<<<<<<< HEAD
describe('Atomic Tour Booking Checkout REST API (Day 6)', () => {
=======
describe('Atomic Tour Booking Transaction API (Day 6)', () => {
>>>>>>> 3f31142665eaa24581f655e5cb905036adfb3410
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
<<<<<<< HEAD
    clearInMemoryBookings();
  });

  it('POST /api/bookings creates confirmed booking with unique Booking Reference ID', async () => {
    const travelDate = futureDateString(10);
    const payload = {
      packageId: 101,
      travelDate,
      numTravelers: 2,
      hotelTier: 'Deluxe',
      cabAddon: true,
      travelerDetails: {
        fullName: 'Rohan Mehta',
        email: 'rohan@example.com',
        phone: '9876543210',
        specialRequests: 'Window seat preferred',
      },
    };

    const res1 = await request('/api/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    assert.equal(res1.status, 201);
    assert.match(res1.body.bookingReference, /^BK-\d{8}-[A-F0-9]{6}$/);
    assert.equal(res1.body.booking.bookingStatus, 'Confirmed');
    assert.equal(res1.body.booking.paymentStatus, 'Paid');
    assert.ok(res1.body.pricingBreakdown.grandTotal > 0);

    const res2 = await request('/api/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    assert.equal(res2.status, 201);
    assert.notEqual(res1.body.bookingReference, res2.body.bookingReference);
  });

  it('prevents overbooking atomically (409) and releases seats on cancellation', async () => {
    const travelDate = futureDateString(20);
    // Package 101 has max_group_size: 16
    const first = await request('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        packageId: 101,
        travelDate,
        numTravelers: 14,
        hotelTier: 'Standard',
        cabAddon: false,
        travelerDetails: {
          fullName: 'Group Leader',
          email: 'leader@example.com',
          phone: '9876543210',
        },
      }),
    });
    assert.equal(first.status, 201);

    // Requesting 4 more seats when only 2 remain -> 409 Conflict
    const overbook = await request('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        packageId: 101,
        travelDate,
        numTravelers: 4,
        hotelTier: 'Standard',
        cabAddon: false,
        travelerDetails: {
          fullName: 'Second Group',
          email: 'second@example.com',
          phone: '9876543211',
        },
      }),
    });
    assert.equal(overbook.status, 409);

    // Cancel first booking -> releases 14 seats
    const cancelRes = await request(
      `/api/bookings/${first.body.bookingReference}/cancel`,
      { method: 'PATCH' }
    );
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.body.booking.bookingStatus, 'Cancelled');

    // Now booking 4 seats succeeds
    const retryRes = await request('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        packageId: 101,
        travelDate,
        numTravelers: 4,
        hotelTier: 'Standard',
        cabAddon: false,
        travelerDetails: {
          fullName: 'Second Group',
          email: 'second@example.com',
          phone: '9876543211',
        },
      }),
    });
    assert.equal(retryRes.status, 201);
  });

  it('validates traveler details and fetches booking by reference ID', async () => {
    const invalid = await request('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        packageId: 101,
        travelDate: futureDateString(5),
        numTravelers: 1,
        travelerDetails: {
          fullName: 'A',
          email: 'bad-email',
          phone: '123',
        },
      }),
    });
    assert.equal(invalid.status, 400);

    const valid = await request('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        packageId: 101,
        travelDate: futureDateString(5),
        numTravelers: 1,
        travelerDetails: {
          fullName: 'Ananya Verma',
          email: 'ananya@example.com',
          phone: '9123456789',
        },
      }),
    });
    assert.equal(valid.status, 201);

    const lookup = await request(`/api/bookings/${valid.body.bookingReference}`);
    assert.equal(lookup.status, 200);
    assert.equal(lookup.body.booking.bookingReference, valid.body.bookingReference);
=======
    mongoose.startSession = originalStartSession;
    Package.findById = originalPackageFindById;
    Booking.aggregate = originalBookingAggregate;
    Booking.exists = originalBookingExists;
    Booking.create = originalBookingCreate;
    Booking.find = originalBookingFind;
    Booking.findOne = originalBookingFindOne;
  });

  it('requires authentication on booking endpoints', async () => {
    const res = await request('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({}),
    });
    assert.equal(res.status, 401);
  });

  it('creates booking in a transaction with unique Booking Reference ID and traveler details', async () => {
    const mockSession = createMockSession();
    mongoose.startSession = async () => mockSession;

    const pkgId = new mongoose.Types.ObjectId().toString();
    const userId = new mongoose.Types.ObjectId().toString();

    Package.findById = () => ({
      session: () => ({
        lean: async () => ({
          _id: pkgId,
          title: 'Kerala Backwaters Retreat',
          durationDays: 4,
          pricePerPerson: 15000,
          maxGroupSize: 12,
          isAvailable: true,
        }),
      }),
    });

    Booking.aggregate = () => ({
      session: async () => [{ totalTravelers: 3 }],
    });

    let existsChecks = 0;
    Booking.exists = () => ({
      session: async () => {
        existsChecks += 1;
        // Simulate 1 reference collision before finding a unique one
        return existsChecks === 1 ? { _id: 'existing' } : null;
      },
    });

    let createdPayload;
    let createOptions;
    Booking.create = async (docs, options) => {
      createdPayload = docs[0];
      createOptions = options;
      return [
        {
          toObject: () => ({
            _id: new mongoose.Types.ObjectId().toString(),
            ...docs[0],
            createdAt: new Date().toISOString(),
          }),
        },
      ];
    };

    const futureDate = new Date(Date.now() + 14 * 86400000)
      .toISOString()
      .slice(0, 10);

    const { status, body } = await request('/api/bookings', {
      method: 'POST',
      headers: makeAuthHeader({ userId, email: 'aarav@example.com' }),
      body: JSON.stringify({
        packageId: pkgId,
        travelDate: futureDate,
        numTravelers: 2,
        hotelTier: 'Deluxe',
        cabAddon: true,
        contactPhone: '9876543210',
        specialRequests: 'Window seats preferred',
        travelers: [
          {
            fullName: 'Aarav Patel',
            age: 29,
            gender: 'Male',
            email: 'Aarav@Example.com',
            idType: 'Passport',
            idNumber: 'Z1234567',
          },
          {
            fullName: 'Meera Patel',
            age: 27,
            gender: 'Female',
          },
        ],
      }),
    });

    assert.equal(status, 201);
    assert.equal(mockSession.calls.startTransaction, 1);
    assert.equal(mockSession.calls.commitTransaction, 1);
    assert.equal(mockSession.calls.abortTransaction, 0);
    assert.equal(mockSession.calls.endSession, 1);
    assert.equal(existsChecks, 2);
    assert.equal(createOptions.session, mockSession);

    assert.match(body.booking.bookingReference, /^ST-\d{8}-[A-Z0-9]{6}$/);
    assert.equal(body.booking.user, userId);
    assert.equal(body.booking.numTravelers, 2);
    assert.equal(body.booking.travelers.length, 2);
    assert.equal(body.booking.travelers[0].fullName, 'Aarav Patel');
    assert.equal(body.booking.travelers[0].email, 'aarav@example.com');
    assert.equal(body.booking.travelers[1].fullName, 'Meera Patel');
    assert.equal(body.booking.bookingStatus, 'Confirmed');

    // base: 15000*2 = 30000; hotel Deluxe: 1000*4*2 = 8000; cab: 1200*4 = 4800
    // subtotal = 42800; 0% discount; 5% GST = 2140; grandTotal = 44940
    assert.equal(createdPayload.totalAmount, 44940);
    assert.equal(body.booking.totalAmount, 44940);
    assert.equal(body.availability.remainingSeatsAfter, 7);
  });

  it('aborts transaction when remaining seats are insufficient or package is unavailable', async () => {
    const mockSession = createMockSession();
    mongoose.startSession = async () => mockSession;

    const pkgId = new mongoose.Types.ObjectId().toString();
    Package.findById = () => ({
      session: () => ({
        lean: async () => ({
          _id: pkgId,
          title: 'Leh Ladakh Expedition',
          durationDays: 6,
          pricePerPerson: 25000,
          maxGroupSize: 10,
          isAvailable: true,
        }),
      }),
    });
    Booking.aggregate = () => ({
      session: async () => [{ totalTravelers: 9 }],
    });

    const futureDate = new Date(Date.now() + 7 * 86400000)
      .toISOString()
      .slice(0, 10);

    const conflict = await request('/api/bookings', {
      method: 'POST',
      headers: makeAuthHeader(),
      body: JSON.stringify({
        packageId: pkgId,
        travelDate: futureDate,
        travelers: [
          { fullName: 'Traveler One', age: 30 },
          { fullName: 'Traveler Two', age: 28 },
        ],
      }),
    });

    assert.equal(conflict.status, 409);
    assert.match(conflict.body.message, /Only 1 seat\(s\) remaining/);
    assert.equal(mockSession.calls.startTransaction, 1);
    assert.equal(mockSession.calls.commitTransaction, 0);
    assert.equal(mockSession.calls.abortTransaction, 1);
    assert.equal(mockSession.calls.endSession, 1);
  });

  it('validates booking inputs before opening a transaction', async () => {
    let sessionStarted = false;
    mongoose.startSession = async () => {
      sessionStarted = true;
      return createMockSession();
    };

    const pkgId = new mongoose.Types.ObjectId().toString();
    const futureDate = new Date(Date.now() + 5 * 86400000)
      .toISOString()
      .slice(0, 10);

    const invalidPayloads = [
      {},
      { packageId: 'invalid-id', travelDate: futureDate, travelers: [{ fullName: 'Test User', age: 25 }] },
      { packageId: pkgId, travelDate: '2020-01-01', travelers: [{ fullName: 'Test User', age: 25 }] },
      { packageId: pkgId, travelDate: futureDate, travelers: [] },
      {
        packageId: pkgId,
        travelDate: futureDate,
        numTravelers: 2,
        travelers: [{ fullName: 'Test User', age: 25 }],
      },
      {
        packageId: pkgId,
        travelDate: futureDate,
        travelers: [{ fullName: 'A', age: 25 }],
      },
      {
        packageId: pkgId,
        travelDate: futureDate,
        travelers: [{ fullName: 'Valid Name', age: -1 }],
      },
    ];

    for (const payload of invalidPayloads) {
      const { status } = await request('/api/bookings', {
        method: 'POST',
        headers: makeAuthHeader(),
        body: JSON.stringify(payload),
      });
      assert.equal(status, 400);
    }

    assert.equal(sessionStarted, false);
  });

  it('retrieves booking by Booking Reference ID and enforces ownership', async () => {
    const ownerId = new mongoose.Types.ObjectId().toString();
    const otherUserId = new mongoose.Types.ObjectId().toString();

    Booking.findOne = () => ({
      populate: () => ({
        lean: async () => ({
          _id: new mongoose.Types.ObjectId().toString(),
          bookingReference: 'ST-20261225-XYZ789',
          user: ownerId,
          bookingStatus: 'Confirmed',
          travelers: [{ fullName: 'Aarav Patel', age: 29 }],
        }),
      }),
    });

    const forbidden = await request('/api/bookings/ST-20261225-XYZ789', {
      headers: makeAuthHeader({ userId: otherUserId }),
    });
    assert.equal(forbidden.status, 403);

    const allowed = await request('/api/bookings/st-20261225-xyz789', {
      headers: makeAuthHeader({ userId: ownerId }),
    });
    assert.equal(allowed.status, 200);
    assert.equal(allowed.body.booking.bookingReference, 'ST-20261225-XYZ789');
  });

  it('cancels booking inside a transaction and rejects double cancellation', async () => {
    const ownerId = new mongoose.Types.ObjectId().toString();
    const mockSession = createMockSession();
    mongoose.startSession = async () => mockSession;

    let statusValue = 'Confirmed';
    Booking.findOne = () => ({
      session: async () => ({
        _id: new mongoose.Types.ObjectId().toString(),
        bookingReference: 'ST-20261225-CAN123',
        user: ownerId,
        bookingStatus: statusValue,
        paymentStatus: 'Paid',
        async save() {
          statusValue = this.bookingStatus;
        },
        toObject() {
          return {
            bookingReference: this.bookingReference,
            bookingStatus: this.bookingStatus,
            paymentStatus: this.paymentStatus,
          };
        },
      }),
    });

    const res = await request('/api/bookings/ST-20261225-CAN123/cancel', {
      method: 'PATCH',
      headers: makeAuthHeader({ userId: ownerId }),
    });

    assert.equal(res.status, 200);
    assert.equal(res.body.booking.bookingStatus, 'Cancelled');
    assert.equal(res.body.booking.paymentStatus, 'Refunded');
    assert.equal(mockSession.calls.commitTransaction, 1);

    const secondTry = await request('/api/bookings/ST-20261225-CAN123/cancel', {
      method: 'PATCH',
      headers: makeAuthHeader({ userId: ownerId }),
    });
    assert.equal(secondTry.status, 409);
    assert.equal(mockSession.calls.abortTransaction, 1);
>>>>>>> 3f31142665eaa24581f655e5cb905036adfb3410
  });
});

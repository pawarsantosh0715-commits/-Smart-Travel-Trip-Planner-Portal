import { describe, it, before, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import mongoose from 'mongoose';
import app from '../src/app.js';
import Booking from '../src/models/Booking.js';
import Package from '../src/models/Package.js';
import { signAuthToken } from '../src/middleware/authMiddleware.js';

let server;
let baseUrl;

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
}

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  const body = await response.json();
  return { status: response.status, body };
}

describe('Atomic Tour Booking Transaction API (Day 6)', () => {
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
    assert.equal(body.booking.bookingStatus, 'Pending');
    assert.equal(body.booking.paymentStatus, 'Unpaid');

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
    assert.equal(res.body.booking.paymentStatus, 'Refund Requested');
    assert.equal(mockSession.calls.commitTransaction, 1);

    const secondTry = await request('/api/bookings/ST-20261225-CAN123/cancel', {
      method: 'PATCH',
      headers: makeAuthHeader({ userId: ownerId }),
    });
    assert.equal(secondTry.status, 409);
    assert.equal(mockSession.calls.abortTransaction, 1);
  });

  it('pays for a Confirmed booking inside a transaction and rejects Pending booking payment', async () => {
    const ownerId = new mongoose.Types.ObjectId().toString();
    const mockSession = createMockSession();
    mongoose.startSession = async () => mockSession;

    let currentBookingStatus = 'Pending';
    let currentPaymentStatus = 'Unpaid';
    Booking.findOne = () => ({
      session: async () => ({
        _id: new mongoose.Types.ObjectId().toString(),
        bookingReference: 'ST-20261225-PAY123',
        user: ownerId,
        bookingStatus: currentBookingStatus,
        paymentStatus: currentPaymentStatus,
        async save() {
          currentPaymentStatus = this.paymentStatus;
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

    const pendingPay = await request('/api/bookings/ST-20261225-PAY123/pay', {
      method: 'PATCH',
      headers: makeAuthHeader({ userId: ownerId }),
    });
    assert.equal(pendingPay.status, 409);
    assert.equal(mockSession.calls.abortTransaction, 1);

    currentBookingStatus = 'Confirmed';
    const confirmedPay = await request('/api/bookings/ST-20261225-PAY123/pay', {
      method: 'PATCH',
      headers: makeAuthHeader({ userId: ownerId }),
    });
    assert.equal(confirmedPay.status, 200);
    assert.equal(confirmedPay.body.booking.paymentStatus, 'Paid');
    assert.equal(mockSession.calls.commitTransaction, 1);
  });

  it('returns upcoming and past booking history with ?type filtering (Day 7)', async () => {
    const ownerId = new mongoose.Types.ObjectId().toString();
    const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const pastDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

    const sampleBookings = [
      {
        _id: 'b1',
        bookingReference: 'ST-20261228-UP0001',
        user: ownerId,
        travelDate: futureDate,
        bookingStatus: 'Confirmed',
      },
      {
        _id: 'b2',
        bookingReference: 'ST-20261228-CN0002',
        user: ownerId,
        travelDate: futureDate,
        bookingStatus: 'Cancelled',
      },
      {
        _id: 'b3',
        bookingReference: 'ST-20261201-PS0003',
        user: ownerId,
        travelDate: pastDate,
        bookingStatus: 'Confirmed',
      },
    ];

    Booking.find = () => ({
      populate: () => ({
        sort: () => ({
          lean: async () => sampleBookings,
        }),
      }),
    });

    const allRes = await request('/api/bookings', {
      headers: makeAuthHeader({ userId: ownerId }),
    });
    assert.equal(allRes.status, 200);
    assert.equal(allRes.body.count, 3);
    assert.deepEqual(allRes.body.summary, { total: 3, upcoming: 1, past: 2 });
    assert.equal(allRes.body.upcomingBookings.length, 1);
    assert.equal(allRes.body.pastBookings.length, 2);

    const upcomingRes = await request('/api/bookings?type=upcoming', {
      headers: makeAuthHeader({ userId: ownerId }),
    });
    assert.equal(upcomingRes.status, 200);
    assert.equal(upcomingRes.body.count, 1);
    assert.equal(upcomingRes.body.bookings[0].bookingReference, 'ST-20261228-UP0001');

    const pastRes = await request('/api/bookings?type=past', {
      headers: makeAuthHeader({ userId: ownerId }),
    });
    assert.equal(pastRes.status, 200);
    assert.equal(pastRes.body.count, 2);

    const badTypeRes = await request('/api/bookings?type=invalid', {
      headers: makeAuthHeader({ userId: ownerId }),
    });
    assert.equal(badTypeRes.status, 400);
  });

  it('falls back to non-transactional cancellation on standalone MongoDB (Day 7)', async () => {
    const ownerId = new mongoose.Types.ObjectId().toString();
    const mockSession = createMockSession();
    mongoose.startSession = async () => mockSession;

    Booking.findOne = () => ({
      session: async () => {
        const err = new Error('Transaction numbers are only allowed on a replica set member');
        err.code = 20;
        throw err;
      },
      _id: new mongoose.Types.ObjectId().toString(),
      bookingReference: 'ST-20261225-STD123',
      user: ownerId,
      bookingStatus: 'Pending',
      paymentStatus: 'Unpaid',
      async save() {},
      toObject() {
        return {
          bookingReference: this.bookingReference,
          bookingStatus: this.bookingStatus,
          paymentStatus: this.paymentStatus,
        };
      },
    });

    const res = await request('/api/bookings/ST-20261225-STD123/cancel', {
      method: 'PATCH',
      headers: makeAuthHeader({ userId: ownerId }),
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.booking.bookingStatus, 'Cancelled');
    assert.equal(mockSession.calls.abortTransaction, 1);
  });
});

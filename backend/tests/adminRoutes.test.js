import { describe, it, before, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import mongoose from 'mongoose';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Admin from '../src/models/Admin.js';
import Booking from '../src/models/Booking.js';
import Destination from '../src/models/Destination.js';
import Package from '../src/models/Package.js';
import Itinerary from '../src/models/Itinerary.js';
import Session from '../src/models/Session.js';
import { signAuthToken } from '../src/middleware/authMiddleware.js';

let server;
let baseUrl;

const originals = {
  UserCount: User.countDocuments,
  AdminCount: Admin.countDocuments,
  BookingCount: Booking.countDocuments,
  DestCount: Destination.countDocuments,
  PkgCount: Package.countDocuments,
  ItinCount: Itinerary.countDocuments,
  SessionCount: Session.countDocuments,
  BookingFind: Booking.find,
  UserFind: User.find,
  AdminFind: Admin.find,
  DestAgg: Destination.aggregate,
  BookingAgg: Booking.aggregate,
  BookingFindById: Booking.findById,
  PkgFind: Package.find,
  PkgCreate: Package.create,
  PkgFindById: Package.findById,
  PkgFindByIdAndUpdate: Package.findByIdAndUpdate,
  PkgFindByIdAndDelete: Package.findByIdAndDelete,
};

function authHeader(role = 'admin') {
  const token = signAuthToken({
    _id: new mongoose.Types.ObjectId().toString(),
    email: `${role}@example.com`,
    role,
    fullName: `Test ${role}`,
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

describe('Admin Panel Management API', () => {
  before(async () => {
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    baseUrl = `http://127.0.0.1:${port(server)}`;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  afterEach(() => {
    User.countDocuments = originals.UserCount;
    Admin.countDocuments = originals.AdminCount;
    Booking.countDocuments = originals.BookingCount;
    Destination.countDocuments = originals.DestCount;
    Package.countDocuments = originals.PkgCount;
    Itinerary.countDocuments = originals.ItinCount;
    Session.countDocuments = originals.SessionCount;
    Booking.find = originals.BookingFind;
    User.find = originals.UserFind;
    Admin.find = originals.AdminFind;
    Destination.aggregate = originals.DestAgg;
    Booking.aggregate = originals.BookingAgg;
    Booking.findById = originals.BookingFindById;
    Package.find = originals.PkgFind;
    Package.create = originals.PkgCreate;
    Package.findById = originals.PkgFindById;
    Package.findByIdAndUpdate = originals.PkgFindByIdAndUpdate;
    Package.findByIdAndDelete = originals.PkgFindByIdAndDelete;
  });

  it('blocks non-admin users with 403 and unauthenticated with 401', async () => {
    const unauth = await request('/api/admin/overview');
    assert.equal(unauth.status, 401);

    const customer = await request('/api/admin/overview', {
      headers: authHeader('customer'),
    });
    assert.equal(customer.status, 403);
  });

  it('GET /api/admin/overview returns live stats and recent records', async () => {
    User.countDocuments = async () => 2;
    Admin.countDocuments = async () => 1;
    Booking.countDocuments = async (filter = {}) => {
      if (filter.bookingStatus === 'Pending') return 1;
      if (filter.bookingStatus === 'Confirmed') return 5;
      if (filter.bookingStatus === 'Cancelled') return 2;
      if (filter.paymentStatus === 'Paid') return 4;
      return 8;
    };
    Destination.countDocuments = async () => 6;
    Package.countDocuments = async () => 6;
    Itinerary.countDocuments = async () => 30;
    Session.countDocuments = async () => 2;

    Booking.find = () => ({
      populate: () => ({
        populate: () => ({
          sort: () => ({
            limit: () => ({
              lean: async () => [{ _id: 'b1', bookingReference: 'ST-1' }],
            }),
          }),
        }),
      }),
    });
    User.find = () => ({
      select: () => ({
        sort: () => ({
          limit: () => ({
            lean: async () => [{ _id: 'u1', fullName: 'Demo', email: 'd@e.com', role: 'customer' }],
          }),
        }),
      }),
    });
    Admin.find = () => ({
      select: () => ({
        sort: () => ({
          limit: () => ({
            lean: async () => [{ _id: 'a1', fullName: 'Jash', email: 'j@e.com', role: 'admin' }],
          }),
        }),
      }),
    });
    Booking.aggregate = async () => [{ totalRevenue: 45000 }];

    const { status, body } = await request('/api/admin/overview', {
      headers: authHeader('admin'),
    });

    assert.equal(status, 200);
    assert.equal(body.stats.totalUsers, 2);
    assert.equal(body.stats.totalAdmins, 1);
    assert.equal(body.stats.totalBookings, 8);
    assert.equal(body.stats.pendingBookings, 1);
    assert.equal(body.recentBookings.length, 1);
    assert.equal(body.recentAccounts.length, 2);
  });

  it('PATCH /api/admin/bookings/:id updates bookingStatus and paymentStatus', async () => {
    const bookingId = new mongoose.Types.ObjectId().toString();
    let saved = false;
    const mockDoc = {
      _id: bookingId,
      bookingStatus: 'Pending',
      paymentStatus: 'Unpaid',
      async save() {
        saved = true;
      },
    };
    Booking.findById = (id) => {
      if (saved) {
        return {
          populate: () => ({
            populate: () => ({
              lean: async () => ({
                _id: id,
                bookingStatus: 'Confirmed',
                paymentStatus: 'Paid',
              }),
            }),
          }),
        };
      }
      return mockDoc;
    };

    const { status, body } = await request(`/api/admin/bookings/${bookingId}`, {
      method: 'PATCH',
      headers: authHeader('admin'),
      body: JSON.stringify({ bookingStatus: 'Confirmed', paymentStatus: 'Paid' }),
    });

    assert.equal(status, 200);
    assert.equal(saved, true);
    assert.equal(body.booking.bookingStatus, 'Confirmed');
    assert.equal(body.booking.paymentStatus, 'Paid');
  });

  it('GET /api/admin/stats returns totalRevenue and booking counts (Day 8)', async () => {
    User.countDocuments = async () => 5;
    Admin.countDocuments = async () => 1;
    Booking.countDocuments = async (filter = {}) => {
      if (filter.bookingStatus === 'Pending') return 2;
      if (filter.bookingStatus === 'Confirmed') return 4;
      if (filter.bookingStatus === 'Cancelled') return 1;
      if (filter.paymentStatus === 'Paid') return 3;
      return 7;
    };
    Destination.countDocuments = async () => 4;
    Package.countDocuments = async () => 10;
    Itinerary.countDocuments = async () => 20;
    Session.countDocuments = async () => 3;
    Booking.find = () => ({
      populate: () => ({
        populate: () => ({
          sort: () => ({
            limit: () => ({
              lean: async () => [],
            }),
          }),
        }),
      }),
    });
    User.find = () => ({
      select: () => ({ sort: () => ({ limit: () => ({ lean: async () => [] }) }) }),
    });
    Admin.find = () => ({
      select: () => ({ sort: () => ({ limit: () => ({ lean: async () => [] }) }) }),
    });
    Booking.aggregate = async () => [{ totalRevenue: 125000 }];

    const { status, body } = await request('/api/admin/stats', {
      headers: authHeader('admin'),
    });

    assert.equal(status, 200);
    assert.equal(body.stats.totalRevenue, 125000);
    assert.equal(body.stats.totalBookings, 7);
    assert.equal(body.stats.totalPackages, 10);
  });

  it('supports Admin Package CRUD: list, create, update, and delete (Day 8)', async () => {
    const destId = new mongoose.Types.ObjectId().toString();
    const pkgId = new mongoose.Types.ObjectId().toString();

    Package.find = () => ({
      populate: () => ({
        sort: () => ({
          lean: async () => [{ _id: pkgId, title: 'Goa Escape', pricePerPerson: 12000 }],
        }),
      }),
    });
    const listRes = await request('/api/admin/packages', {
      headers: authHeader('admin'),
    });
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.packages.length, 1);

    Package.create = async (doc) => ({ _id: pkgId, ...doc });
    Package.findById = () => ({
      populate: () => ({
        lean: async () => ({
          _id: pkgId,
          destination: { _id: destId, name: 'Goa' },
          title: 'Goa Escape',
          durationDays: 4,
          pricePerPerson: 12000,
          maxGroupSize: 15,
          isAvailable: true,
        }),
      }),
    });

    const createRes = await request('/api/admin/packages', {
      method: 'POST',
      headers: authHeader('admin'),
      body: JSON.stringify({
        destination: destId,
        title: 'Goa Escape',
        durationDays: 4,
        pricePerPerson: 12000,
        maxGroupSize: 15,
      }),
    });
    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.package.title, 'Goa Escape');

    Package.findByIdAndUpdate = () => ({
      populate: () => ({
        lean: async () => ({
          _id: pkgId,
          title: 'Goa Luxury Escape',
          pricePerPerson: 18000,
        }),
      }),
    });

    const updateRes = await request(`/api/admin/packages/${pkgId}`, {
      method: 'PATCH',
      headers: authHeader('admin'),
      body: JSON.stringify({ title: 'Goa Luxury Escape', pricePerPerson: 18000 }),
    });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.package.title, 'Goa Luxury Escape');

    Package.findByIdAndDelete = () => ({
      lean: async () => ({ _id: pkgId }),
    });
    const deleteRes = await request(`/api/admin/packages/${pkgId}`, {
      method: 'DELETE',
      headers: authHeader('admin'),
    });
    assert.equal(deleteRes.status, 200);
    assert.equal(deleteRes.body.message, 'Package deleted');
  });
});

function port(srv) {
  return srv.address().port;
}

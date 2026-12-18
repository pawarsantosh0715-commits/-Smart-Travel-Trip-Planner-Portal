import { describe, it, before, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../src/app.js';
import { clearInMemoryBookings } from '../src/controllers/bookingController.js';

let server;
let baseUrl;

function futureDateString(daysAhead = 14) {
  const date = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
  return date.toISOString().slice(0, 10);
}

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const body = await response.json();
  return { status: response.status, body };
}

describe('Atomic Tour Booking Checkout REST API (Day 6)', () => {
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
  });
});

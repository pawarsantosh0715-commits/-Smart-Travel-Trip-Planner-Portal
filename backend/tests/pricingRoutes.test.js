import { describe, it, before, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import mongoose from 'mongoose';
import app from '../src/app.js';
import Package from '../src/models/Package.js';
import Booking from '../src/models/Booking.js';

let server;
let baseUrl;

const originalPackageFindById = Package.findById;
const originalBookingAggregate = Booking.aggregate;

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const body = await response.json();
  return { status: response.status, body };
}

describe('Pricing & Availability Calculation REST API (Day 4)', () => {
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
    Package.findById = originalPackageFindById;
    Booking.aggregate = originalBookingAggregate;
  });

  it('calculates Standard tier with 2 travelers (0% group discount) and 5% GST', async () => {
    const pkgId = new mongoose.Types.ObjectId().toString();
    Package.findById = () => ({
      lean: async () => ({
        _id: pkgId,
        title: 'Goa Beach Escape',
        durationDays: 3,
        pricePerPerson: 10000,
        maxGroupSize: 20,
        isAvailable: true,
      }),
    });

    const { status, body } = await request('/api/pricing/calculate', {
      method: 'POST',
      body: JSON.stringify({
        packageId: pkgId,
        numTravelers: 2,
        hotelTier: 'Standard',
        cabAddon: false,
      }),
    });

    assert.equal(status, 200);
    assert.equal(body.availability.isAvailable, true);
    assert.equal(body.pricing.basePackageTotal, 20000);
    assert.equal(body.pricing.hotelUpgradeCost, 0);
    assert.equal(body.pricing.cabAddonCost, 0);
    assert.equal(body.pricing.subtotal, 20000);
    assert.equal(body.pricing.groupDiscountPercent, 0);
    assert.equal(body.pricing.groupDiscountAmount, 0);
    assert.equal(body.pricing.taxableAmount, 20000);
    assert.equal(body.pricing.gstPercent, 5);
    assert.equal(body.pricing.gstAmount, 1000);
    assert.equal(body.pricing.grandTotal, 21000);
  });

  it('calculates Deluxe tier + cabAddon + 10% group discount (4 travelers) + 5% GST', async () => {
    const pkgId = new mongoose.Types.ObjectId().toString();
    Package.findById = () => ({
      lean: async () => ({
        _id: pkgId,
        title: 'Manali Mountain Trip',
        durationDays: 4,
        pricePerPerson: 12000,
        maxGroupSize: 20,
        isAvailable: true,
      }),
    });

    const { status, body } = await request('/api/pricing/calculate', {
      method: 'POST',
      body: JSON.stringify({
        packageId: pkgId,
        numTravelers: 4,
        hotelTier: 'Deluxe',
        cabAddon: true,
      }),
    });

    assert.equal(status, 200);
    // base: 12000 * 4 = 48000
    // hotel (Deluxe 1000/day/person): 1000 * 4 * 4 = 16000
    // cab (1200/day): 1200 * 4 = 4800
    // subtotal: 68800
    // 10% discount: 6880 -> taxable: 61920
    // 5% GST: 3096 -> grandTotal: 65016
    assert.equal(body.pricing.basePackageTotal, 48000);
    assert.equal(body.pricing.hotelUpgradeCost, 16000);
    assert.equal(body.pricing.cabAddonCost, 4800);
    assert.equal(body.pricing.subtotal, 68800);
    assert.equal(body.pricing.groupDiscountPercent, 10);
    assert.equal(body.pricing.groupDiscountAmount, 6880);
    assert.equal(body.pricing.taxableAmount, 61920);
    assert.equal(body.pricing.gstAmount, 3096);
    assert.equal(body.pricing.grandTotal, 65016);
  });

  it('calculates Luxury tier + 15% group discount (7+ travelers) and checks travelDate availability', async () => {
    const pkgId = new mongoose.Types.ObjectId().toString();
    Package.findById = () => ({
      lean: async () => ({
        _id: pkgId,
        title: 'Dubai Luxury Tour',
        durationDays: 5,
        pricePerPerson: 20000,
        maxGroupSize: 15,
        isAvailable: true,
      }),
    });

    Booking.aggregate = async () => [{ totalTravelers: 5 }];

    const futureDate = new Date(Date.now() + 10 * 86400000)
      .toISOString()
      .slice(0, 10);

    const { status, body } = await request('/api/pricing/calculate', {
      method: 'POST',
      body: JSON.stringify({
        packageId: pkgId,
        numTravelers: 8,
        hotelTier: 'Luxury',
        cabAddon: true,
        travelDate: futureDate,
      }),
    });

    assert.equal(status, 200);
    // Remaining seats: 15 - 5 = 10 >= 8 -> available
    assert.equal(body.availability.isAvailable, true);
    assert.equal(body.availability.bookedTravelers, 5);
    assert.equal(body.availability.remainingSeats, 10);

    // base: 20000 * 8 = 160000
    // hotel (Luxury 2500/day/person): 2500 * 5 * 8 = 100000
    // cab (1200/day): 1200 * 5 = 6000
    // subtotal: 266000
    // 15% discount: 39900 -> taxable: 226100
    // 5% GST: 11305 -> grandTotal: 237405
    assert.equal(body.pricing.groupDiscountPercent, 15);
    assert.equal(body.pricing.groupDiscountAmount, 39900);
    assert.equal(body.pricing.taxableAmount, 226100);
    assert.equal(body.pricing.gstAmount, 11305);
    assert.equal(body.pricing.grandTotal, 237405);
  });

  it('reports unavailable when package is disabled or requested travelers exceed remaining seats', async () => {
    const pkgId = new mongoose.Types.ObjectId().toString();
    Package.findById = () => ({
      lean: async () => ({
        _id: pkgId,
        title: 'Sold Out Tour',
        durationDays: 3,
        pricePerPerson: 5000,
        maxGroupSize: 10,
        isAvailable: false,
      }),
    });

    let res = await request('/api/pricing/calculate', {
      method: 'POST',
      body: JSON.stringify({ packageId: pkgId, numTravelers: 2 }),
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.availability.isAvailable, false);
    assert.equal(res.body.availability.reason, 'Package is currently unavailable');

    Package.findById = () => ({
      lean: async () => ({
        _id: pkgId,
        title: 'Limited Seats Tour',
        durationDays: 3,
        pricePerPerson: 5000,
        maxGroupSize: 10,
        isAvailable: true,
      }),
    });
    Booking.aggregate = async () => [{ totalTravelers: 8 }];

    const futureDate = new Date(Date.now() + 5 * 86400000)
      .toISOString()
      .slice(0, 10);

    res = await request(
      `/api/pricing/availability/${pkgId}?travelDate=${futureDate}&numTravelers=4`
    );
    assert.equal(res.status, 200);
    assert.equal(res.body.availability.isAvailable, false);
    assert.equal(res.body.availability.remainingSeats, 2);
  });

  it('validates inputs and handles 404 for missing package', async () => {
    const pkgId = new mongoose.Types.ObjectId().toString();
    const pastDate = '2020-01-01';

    const invalidCases = [
      {},
      { packageId: 'bad-id' },
      { packageId: pkgId, numTravelers: 0 },
      { packageId: pkgId, numTravelers: 2.5 },
      { packageId: pkgId, hotelTier: 'UltraLuxury' },
      { packageId: pkgId, cabAddon: 'true' },
      { packageId: pkgId, travelDate: 'not-a-date' },
      { packageId: pkgId, travelDate: pastDate },
    ];

    for (const payload of invalidCases) {
      const { status, body } = await request('/api/pricing/calculate', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      assert.equal(status, 400);
      assert.ok(body.message);
    }

    Package.findById = () => ({ lean: async () => null });
    const notFound = await request('/api/pricing/calculate', {
      method: 'POST',
      body: JSON.stringify({ packageId: pkgId, numTravelers: 2 }),
    });
    assert.equal(notFound.status, 404);
  });
});

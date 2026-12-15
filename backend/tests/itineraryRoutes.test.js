import { describe, it, before, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import mongoose from 'mongoose';
import app from '../src/app.js';
import Package from '../src/models/Package.js';
import Itinerary from '../src/models/Itinerary.js';
import CustomItinerary from '../src/models/CustomItinerary.js';

let server;
let baseUrl;

const originalPackageFindById = Package.findById;
const originalItineraryFind = Itinerary.find;
const originalCustomCreate = CustomItinerary.create;
const originalCustomFind = CustomItinerary.find;
const originalCustomCount = CustomItinerary.countDocuments;
const originalCustomFindById = CustomItinerary.findById;
const originalCustomFindByIdAndUpdate = CustomItinerary.findByIdAndUpdate;
const originalCustomFindByIdAndDelete = CustomItinerary.findByIdAndDelete;

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const body = await response.json();
  return { status: response.status, body };
}

describe('Custom Itinerary REST API endpoints (Day 3)', () => {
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
    Itinerary.find = originalItineraryFind;
    CustomItinerary.create = originalCustomCreate;
    CustomItinerary.find = originalCustomFind;
    CustomItinerary.countDocuments = originalCustomCount;
    CustomItinerary.findById = originalCustomFindById;
    CustomItinerary.findByIdAndUpdate = originalCustomFindByIdAndUpdate;
    CustomItinerary.findByIdAndDelete = originalCustomFindByIdAndDelete;
  });

  it('POST /api/itineraries saves sorted day-by-day schedule and computes itemized breakdown', async () => {
    const pkgId = new mongoose.Types.ObjectId().toString();
    const userId = new mongoose.Types.ObjectId().toString();
    const createdId = new mongoose.Types.ObjectId().toString();

    Package.findById = () => ({
      lean: async () => ({
        _id: pkgId,
        title: 'Goa Explorer',
        pricePerPerson: 500,
      }),
    });

    let savedPayload;
    CustomItinerary.create = async (payload) => {
      savedPayload = payload;
      return {
        toObject: () => ({
          _id: createdId,
          ...payload,
        }),
      };
    };

    const { status, body } = await request('/api/itineraries', {
      method: 'POST',
      body: JSON.stringify({
        packageId: pkgId,
        userId,
        travelers: 2,
        hotelTier: 'Deluxe',
        cabAddon: true,
        days: [
          {
            dayNumber: 2,
            activityTitle: 'Fort Aguada & Cruise',
            mealIncluded: 'Dinner',
            stayLocation: 'North Goa',
            estimatedCost: 100,
          },
          {
            dayNumber: 1,
            activityTitle: 'Baga Beach Arrival',
            mealIncluded: 'Breakfast',
            stayLocation: 'North Goa',
            estimatedCost: 50,
          },
        ],
      }),
    });

    assert.equal(status, 201);
    assert.equal(savedPayload.days[0].dayNumber, 1);
    assert.equal(savedPayload.days[1].dayNumber, 2);
    assert.equal(body.itinerary.title, 'Goa Explorer (Custom)');

    // Breakdown:
    // basePackageTotal: 500 * 2 = 1000
    // hotelUpgradeCost (Deluxe=50): 50 * 2 days * 2 travelers = 200
    // cabAddonCost: 40 * 2 days = 80
    // activitiesCost: 50 + 100 = 150
    // grandTotal = 1430
    assert.equal(body.itemizedBreakdown.totalDays, 2);
    assert.equal(body.itemizedBreakdown.basePackageTotal, 1000);
    assert.equal(body.itemizedBreakdown.hotelUpgradeCost, 200);
    assert.equal(body.itemizedBreakdown.cabAddonCost, 80);
    assert.equal(body.itemizedBreakdown.activitiesCost, 150);
    assert.equal(body.itemizedBreakdown.grandTotal, 1430);
  });

  it('POST /api/itineraries validates inputs and handles missing package', async () => {
    const pkgId = new mongoose.Types.ObjectId().toString();
    Package.findById = () => ({
      lean: async () => ({ _id: pkgId, title: 'Goa', pricePerPerson: 500 }),
    });

    const invalidPayloads = [
      {},
      { packageId: 'bad-id', days: [{ dayNumber: 1, activityTitle: 'Walk' }] },
      { packageId: pkgId, days: [] },
      {
        packageId: pkgId,
        days: [
          { dayNumber: 1, activityTitle: 'A' },
          { dayNumber: 1, activityTitle: 'B' },
        ],
      },
      {
        packageId: pkgId,
        hotelTier: 'Presidential',
        days: [{ dayNumber: 1, activityTitle: 'A' }],
      },
      {
        packageId: pkgId,
        cabAddon: 'yes',
        days: [{ dayNumber: 1, activityTitle: 'A' }],
      },
      {
        packageId: pkgId,
        days: [{ dayNumber: 1, activityTitle: 'A', estimatedCost: -5 }],
      },
    ];

    for (const payload of invalidPayloads) {
      const { status, body } = await request('/api/itineraries', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      assert.equal(status, 400);
      assert.ok(body.message);
    }

    Package.findById = () => ({ lean: async () => null });
    const notFound = await request('/api/itineraries', {
      method: 'POST',
      body: JSON.stringify({
        packageId: pkgId,
        days: [{ dayNumber: 1, activityTitle: 'A' }],
      }),
    });
    assert.equal(notFound.status, 404);
  });

  it('GET /api/itineraries lists saved custom itineraries with filters and breakdown', async () => {
    const userId = new mongoose.Types.ObjectId().toString();
    const pkgId = new mongoose.Types.ObjectId().toString();
    let capturedFilter;

    CustomItinerary.find = (filter) => {
      capturedFilter = filter;
      return {
        populate: () => ({
          sort: () => ({
            skip: () => ({
              limit: () => ({
                lean: async () => [
                  {
                    _id: new mongoose.Types.ObjectId().toString(),
                    package: { _id: pkgId, title: 'Manali', pricePerPerson: 300 },
                    travelers: 1,
                    hotelTier: 'Standard',
                    cabAddon: false,
                    days: [{ dayNumber: 1, activityTitle: 'Mall Road', estimatedCost: 25 }],
                  },
                ],
              }),
            }),
          }),
        }),
      };
    };
    CustomItinerary.countDocuments = async () => 1;

    const { status, body } = await request(
      `/api/itineraries?userId=${userId}&packageId=${pkgId}&page=1&limit=5`
    );
    assert.equal(status, 200);
    assert.deepEqual(capturedFilter, { user: userId, package: pkgId });
    assert.equal(body.itineraries.length, 1);
    assert.equal(body.itineraries[0].itemizedBreakdown.grandTotal, 325);
    assert.deepEqual(body.pagination, {
      total: 1,
      page: 1,
      limit: 5,
      totalPages: 1,
    });
  });

  it('GET /api/itineraries/package/:packageId returns default itemized package breakdown', async () => {
    const pkgId = new mongoose.Types.ObjectId().toString();

    Package.findById = () => ({
      populate: () => ({
        lean: async () => ({
          _id: pkgId,
          title: 'Kerala Backwaters',
          pricePerPerson: 700,
          destination: { name: 'Alleppey' },
        }),
      }),
    });
    Itinerary.find = () => ({
      sort: () => ({
        lean: async () => [
          { dayNumber: 1, activityTitle: 'Houseboat Check-in', mealIncluded: 'All Meals' },
          { dayNumber: 2, activityTitle: 'Village Canoe Tour', mealIncluded: 'Breakfast' },
        ],
      }),
    });

    const { status, body } = await request(`/api/itineraries/package/${pkgId}`);
    assert.equal(status, 200);
    assert.equal(body.package.title, 'Kerala Backwaters');
    assert.equal(body.itemizedBreakdown.totalDays, 2);
    assert.equal(body.itemizedBreakdown.grandTotal, 700);
  });

  it('GET, PUT, DELETE /api/itineraries/:id handle valid, invalid, and missing IDs', async () => {
    const id = new mongoose.Types.ObjectId().toString();
    const pkg = { _id: new mongoose.Types.ObjectId().toString(), title: 'Leh', pricePerPerson: 800 };

    const invalidGet = await request('/api/itineraries/bad-id');
    assert.equal(invalidGet.status, 400);

    CustomItinerary.findById = () => ({
      populate: () => ({ lean: async () => null }),
      lean: async () => null,
    });
    const missingGet = await request(`/api/itineraries/${id}`);
    assert.equal(missingGet.status, 404);

    CustomItinerary.findById = () => ({
      populate: () => ({
        lean: async () => ({
          _id: id,
          package: pkg,
          travelers: 1,
          hotelTier: 'Luxury',
          cabAddon: false,
          days: [{ dayNumber: 1, activityTitle: 'Pangong Lake', estimatedCost: 60 }],
        }),
      }),
      lean: async () => ({ _id: id, package: pkg._id }),
    });

    const okGet = await request(`/api/itineraries/${id}`);
    assert.equal(okGet.status, 200);
    // 800 + 120 (Luxury 1 day * 1 traveler) + 60 = 980
    assert.equal(okGet.body.itemizedBreakdown.grandTotal, 980);

    CustomItinerary.findByIdAndUpdate = () => ({
      populate: () => ({
        lean: async () => ({
          _id: id,
          package: pkg,
          travelers: 2,
          hotelTier: 'Standard',
          cabAddon: true,
          days: [{ dayNumber: 1, activityTitle: 'Nubra Valley', estimatedCost: 40 }],
        }),
      }),
    });

    const okPut = await request(`/api/itineraries/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        travelers: 2,
        hotelTier: 'Standard',
        cabAddon: true,
        days: [{ dayNumber: 1, activityTitle: 'Nubra Valley', estimatedCost: 40 }],
      }),
    });
    assert.equal(okPut.status, 200);
    // 800*2 + 0 + 40 + 40 = 1680
    assert.equal(okPut.body.itemizedBreakdown.grandTotal, 1680);

    CustomItinerary.findByIdAndDelete = () => ({ lean: async () => ({ _id: id }) });
    const okDelete = await request(`/api/itineraries/${id}`, { method: 'DELETE' });
    assert.equal(okDelete.status, 200);
    assert.equal(okDelete.body.message, 'Custom itinerary deleted successfully');
  });
});

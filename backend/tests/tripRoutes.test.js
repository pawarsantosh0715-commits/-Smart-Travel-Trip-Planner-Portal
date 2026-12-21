import { describe, it, before, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import mongoose from 'mongoose';
import app from '../src/app.js';
import Package from '../src/models/Package.js';
import Itinerary from '../src/models/Itinerary.js';
import Booking from '../src/models/Booking.js';

let server;
let baseUrl;

const originalAggregate = Package.aggregate;
const originalFindById = Package.findById;
const originalItineraryFind = Itinerary.find;
const originalBookingCount = Booking.countDocuments;

async function request(path) {
  const response = await fetch(`${baseUrl}${path}`);
  const body = await response.json();
  return { status: response.status, body };
}

describe('Trip REST API endpoints', () => {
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
    Package.aggregate = originalAggregate;
    Package.findById = originalFindById;
    Itinerary.find = originalItineraryFind;
    Booking.countDocuments = originalBookingCount;
  });

  it('preserves GET /api/health and 404 fallback', async () => {
    const health = await request('/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.body.status, 'ok');

    const missing = await request('/api/nonexistent-route');
    assert.equal(missing.status, 404);
    assert.equal(missing.body.message, 'API route not found');
  });

  it('GET /api/trips returns trips sorted by popularity by default with pagination', async () => {
    let capturedPipeline;
    const mockTrips = [
      { _id: '1', title: 'Bali Escape', popularity: 14, pricePerPerson: 900, durationDays: 5 },
      { _id: '2', title: 'Swiss Alps', popularity: 6, pricePerPerson: 1800, durationDays: 7 },
    ];

    Package.aggregate = async (pipeline) => {
      capturedPipeline = pipeline;
      return [{ trips: mockTrips, totalCount: [{ count: 2 }] }];
    };

    const { status, body } = await request('/api/trips');
    assert.equal(status, 200);
    assert.equal(body.trips.length, 2);
    assert.deepEqual(body.pagination, {
      total: 2,
      page: 1,
      limit: 10,
      totalPages: 1,
    });

    const sortStage = capturedPipeline.find((stage) => stage.$sort);
    assert.deepEqual(sortStage.$sort, { popularity: -1, createdAt: -1 });
  });

  it('GET /api/trips/search supports keyword search by destination or trip name and escapes regex', async () => {
    let capturedPipeline;
    Package.aggregate = async (pipeline) => {
      capturedPipeline = pipeline;
      return [{ trips: [], totalCount: [] }];
    };

    const { status, body } = await request('/api/trips/search?q=Goa+(North)');
    assert.equal(status, 200);
    assert.equal(body.trips.length, 0);
    assert.equal(body.pagination.total, 0);
    assert.equal(body.pagination.totalPages, 0);

    const searchMatch = capturedPipeline.find((stage) => stage.$match?.$or);
    assert.ok(searchMatch, 'Expected $match.$or stage for keyword search');
    assert.equal(searchMatch.$match.$or.length, 4);
    assert.ok(searchMatch.$match.$or[0].title instanceof RegExp);
    assert.equal(searchMatch.$match.$or[0].title.test('Goa (North) Beach'), true);
    assert.ok('destination.name' in searchMatch.$match.$or[1]);
    assert.ok('destination.city' in searchMatch.$match.$or[2]);
    assert.ok('destination.country' in searchMatch.$match.$or[3]);
  });

  it('GET /api/trips/search supports comma-separated "Destination, Country" queries', async () => {
    let capturedPipeline;
    Package.aggregate = async (pipeline) => {
      capturedPipeline = pipeline;
      return [{ trips: [], totalCount: [] }];
    };

    const { status } = await request(
      '/api/trips/search?q=Coorg%20Rainforest%20%26%20Coffee%20Hills%2C%20India'
    );
    assert.equal(status, 200);

    const searchMatch = capturedPipeline.find((stage) => stage.$match?.$and);
    assert.ok(searchMatch, 'Expected $match.$and stage for comma-separated search');
    assert.equal(searchMatch.$match.$and.length, 2);
    assert.equal(
      searchMatch.$match.$and[0].$or[1]['destination.name'].test('Coorg Rainforest & Coffee Hills'),
      true
    );
    assert.equal(
      searchMatch.$match.$and[1].$or[3]['destination.country'].test('India'),
      true
    );
  });

  it('GET /api/trips filters by minBudget, maxBudget, duration, category, and availability', async () => {
    let capturedPipeline;
    Package.aggregate = async (pipeline) => {
      capturedPipeline = pipeline;
      return [{ trips: [{ _id: '10', title: 'Goa Weekend' }], totalCount: [{ count: 1 }] }];
    };

    const { status } = await request(
      '/api/trips?search=goa&minBudget=300&maxBudget=1200&duration=4&category=beach&season=Winter&available=true&page=2&limit=5'
    );
    assert.equal(status, 200);

    const preMatch = capturedPipeline[0].$match;
    assert.deepEqual(preMatch.pricePerPerson, { $gte: 300, $lte: 1200 });
    assert.equal(preMatch.durationDays, 4);
    assert.equal(preMatch.isAvailable, true);

    const postMatch = capturedPipeline.find((stage) => stage.$match?.['destination.category']);
    assert.equal(postMatch.$match['destination.category'], 'Beach');
    assert.ok(postMatch.$match['destination.bestTimeToVisit'] instanceof RegExp);
    assert.equal(postMatch.$match['destination.bestTimeToVisit'].test('Winter (Nov-Feb)'), true);

    const facetStage = capturedPipeline.find((stage) => stage.$facet);
    assert.deepEqual(facetStage.$facet.trips, [{ $skip: 5 }, { $limit: 5 }]);
  });

  it('GET /api/trips supports days alias and minDuration/maxDuration range', async () => {
    let capturedPipeline;
    Package.aggregate = async (pipeline) => {
      capturedPipeline = pipeline;
      return [{ trips: [], totalCount: [] }];
    };

    let res = await request('/api/trips?days=6');
    assert.equal(res.status, 200);
    assert.equal(capturedPipeline[0].$match.durationDays, 6);

    res = await request('/api/trips?minDuration=3&maxDuration=7');
    assert.equal(res.status, 200);
    assert.deepEqual(capturedPipeline[0].$match.durationDays, { $gte: 3, $lte: 7 });
  });

  it('GET /api/trips/popular always sorts by popularity highest first', async () => {
    let capturedPipeline;
    Package.aggregate = async (pipeline) => {
      capturedPipeline = pipeline;
      return [{ trips: [], totalCount: [] }];
    };

    const { status } = await request('/api/trips/popular?sort=price_asc');
    assert.equal(status, 200);

    const sortStage = capturedPipeline.find((stage) => stage.$sort);
    assert.deepEqual(sortStage.$sort, { popularity: -1, createdAt: -1 });
  });

  it('validates query parameters and returns 400 on invalid inputs', async () => {
    const invalidCases = [
      '/api/trips?minBudget=-10',
      '/api/trips?maxBudget=abc',
      '/api/trips?minBudget=1000&maxBudget=500',
      '/api/trips?duration=0',
      '/api/trips?duration=3.5',
      '/api/trips?duration=3&minDuration=2',
      '/api/trips?minDuration=8&maxDuration=4',
      '/api/trips?category=Space',
      '/api/trips?available=maybe',
      '/api/trips?sort=invalid_sort',
      '/api/trips?page=0',
      '/api/trips?limit=101',
    ];

    for (const url of invalidCases) {
      const { status, body } = await request(url);
      assert.equal(status, 400, `Expected 400 for ${url}, got ${status}`);
      assert.ok(body.message, `Expected error message for ${url}`);
    }
  });

  it('GET /api/trips/:id validates ObjectId, handles 404, and returns trip details', async () => {
    const invalidRes = await request('/api/trips/not-a-valid-id');
    assert.equal(invalidRes.status, 400);
    assert.equal(invalidRes.body.message, 'Invalid trip ID format');

    const validId = new mongoose.Types.ObjectId().toString();
    Package.findById = () => ({
      populate: () => ({
        lean: async () => null,
      }),
    });

    const notFoundRes = await request(`/api/trips/${validId}`);
    assert.equal(notFoundRes.status, 404);
    assert.equal(notFoundRes.body.message, 'Trip not found');

    const mockTrip = {
      _id: validId,
      title: 'Kyoto Heritage Tour',
      durationDays: 5,
      pricePerPerson: 1400,
      destination: { name: 'Kyoto', city: 'Kyoto', country: 'Japan', category: 'Heritage' },
    };
    const mockItineraries = [{ dayNumber: 1, activityTitle: 'Fushimi Inari' }];

    Package.findById = () => ({
      populate: () => ({
        lean: async () => mockTrip,
      }),
    });
    Itinerary.find = () => ({
      sort: () => ({
        lean: async () => mockItineraries,
      }),
    });
    Booking.countDocuments = async () => 9;

    const okRes = await request(`/api/trips/${validId}`);
    assert.equal(okRes.status, 200);
    assert.equal(okRes.body.trip.title, 'Kyoto Heritage Tour');
    assert.equal(okRes.body.trip.popularity, 9);
    assert.deepEqual(okRes.body.trip.itineraries, mockItineraries);
  });

  it('returns 500 without leaking internal error details on unexpected failure', async () => {
    Package.aggregate = async () => {
      throw new Error('Sensitive database connection string failure');
    };

    const { status, body } = await request('/api/trips');
    assert.equal(status, 500);
    assert.equal(body.message, 'Internal server error');
  });
});

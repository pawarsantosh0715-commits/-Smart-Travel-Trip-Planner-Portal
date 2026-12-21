import mongoose from 'mongoose';
import Package from '../models/Package.js';
import Itinerary from '../models/Itinerary.js';
import Booking from '../models/Booking.js';

const ALLOWED_CATEGORIES = ['Beach', 'Mountain', 'Heritage', 'Adventure', 'City'];

const SORT_OPTIONS = {
  popularity: { popularity: -1, createdAt: -1 },
  price_asc: { pricePerPerson: 1, popularity: -1, createdAt: -1 },
  price_desc: { pricePerPerson: -1, popularity: -1, createdAt: -1 },
  duration_asc: { durationDays: 1, popularity: -1, createdAt: -1 },
  duration_desc: { durationDays: -1, popularity: -1, createdAt: -1 },
  newest: { createdAt: -1 },
};

class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseOptionalNumber(raw, name, { min = 0, integer = false } = {}) {
  if (raw === undefined || raw === null || raw === '') {
    return undefined;
  }

  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) {
    throw new HttpError(400, `${name} must be a valid number`);
  }
  if (integer && !Number.isInteger(parsed)) {
    throw new HttpError(400, `${name} must be an integer`);
  }
  if (parsed < min) {
    throw new HttpError(400, `${name} must be at least ${min}`);
  }

  return parsed;
}

function parseTripQuery(query, { forceSort } = {}) {
  const rawSearch = query.search ?? query.q ?? query.keyword;
  const search = typeof rawSearch === 'string' ? rawSearch.trim() : '';
  const season = typeof query.season === 'string' ? query.season.trim() : '';

  const minBudget = parseOptionalNumber(query.minBudget, 'minBudget', { min: 0 });
  const maxBudget = parseOptionalNumber(query.maxBudget, 'maxBudget', { min: 0 });
  if (minBudget !== undefined && maxBudget !== undefined && minBudget > maxBudget) {
    throw new HttpError(400, 'minBudget cannot be greater than maxBudget');
  }

  const exactDuration = parseOptionalNumber(
    query.duration ?? query.days,
    query.duration !== undefined ? 'duration' : 'days',
    { min: 1, integer: true }
  );
  const minDuration = parseOptionalNumber(query.minDuration, 'minDuration', {
    min: 1,
    integer: true,
  });
  const maxDuration = parseOptionalNumber(query.maxDuration, 'maxDuration', {
    min: 1,
    integer: true,
  });

  if (exactDuration !== undefined && (minDuration !== undefined || maxDuration !== undefined)) {
    throw new HttpError(400, 'Cannot combine duration/days with minDuration or maxDuration');
  }
  if (minDuration !== undefined && maxDuration !== undefined && minDuration > maxDuration) {
    throw new HttpError(400, 'minDuration cannot be greater than maxDuration');
  }

  let category;
  if (query.category !== undefined && query.category !== '') {
    const matched = ALLOWED_CATEGORIES.find(
      (item) => item.toLowerCase() === String(query.category).trim().toLowerCase()
    );
    if (!matched) {
      throw new HttpError(
        400,
        `category must be one of: ${ALLOWED_CATEGORIES.join(', ')}`
      );
    }
    category = matched;
  }

  let isAvailable;
  if (query.available !== undefined && query.available !== '') {
    if (query.available === 'true') {
      isAvailable = true;
    } else if (query.available === 'false') {
      isAvailable = false;
    } else {
      throw new HttpError(400, 'available must be "true" or "false"');
    }
  }

  const sortKey = forceSort || (query.sort ? String(query.sort).trim() : 'popularity');
  if (!Object.prototype.hasOwnProperty.call(SORT_OPTIONS, sortKey)) {
    throw new HttpError(
      400,
      `sort must be one of: ${Object.keys(SORT_OPTIONS).join(', ')}`
    );
  }

  const page = parseOptionalNumber(query.page, 'page', { min: 1, integer: true }) ?? 1;
  const limit = parseOptionalNumber(query.limit, 'limit', { min: 1, integer: true }) ?? 10;
  if (limit > 100) {
    throw new HttpError(400, 'limit cannot exceed 100');
  }

  return {
    search,
    season,
    minBudget,
    maxBudget,
    exactDuration,
    minDuration,
    maxDuration,
    category,
    isAvailable,
    sortKey,
    page,
    limit,
  };
}

export function buildTripAggregationPipeline(filters) {
  const packageMatch = {};

  if (filters.minBudget !== undefined || filters.maxBudget !== undefined) {
    packageMatch.pricePerPerson = {};
    if (filters.minBudget !== undefined) {
      packageMatch.pricePerPerson.$gte = filters.minBudget;
    }
    if (filters.maxBudget !== undefined) {
      packageMatch.pricePerPerson.$lte = filters.maxBudget;
    }
  }

  if (filters.exactDuration !== undefined) {
    packageMatch.durationDays = filters.exactDuration;
  } else if (filters.minDuration !== undefined || filters.maxDuration !== undefined) {
    packageMatch.durationDays = {};
    if (filters.minDuration !== undefined) {
      packageMatch.durationDays.$gte = filters.minDuration;
    }
    if (filters.maxDuration !== undefined) {
      packageMatch.durationDays.$lte = filters.maxDuration;
    }
  }

  if (filters.isAvailable !== undefined) {
    packageMatch.isAvailable = filters.isAvailable;
  }

  const pipeline = [];

  if (Object.keys(packageMatch).length > 0) {
    pipeline.push({ $match: packageMatch });
  }

  pipeline.push(
    {
      $lookup: {
        from: 'destinations',
        localField: 'destination',
        foreignField: '_id',
        as: 'destination',
      },
    },
    {
      $unwind: {
        path: '$destination',
        preserveNullAndEmptyArrays: true,
      },
    }
  );

  const postLookupMatch = {};

  if (filters.category) {
    postLookupMatch['destination.category'] = filters.category;
  }

  if (filters.season) {
    postLookupMatch['destination.bestTimeToVisit'] = new RegExp(
      escapeRegex(filters.season),
      'i'
    );
  }

  if (filters.search) {
    const terms = filters.search
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean);

    const buildTermOr = (term) => {
      const regex = new RegExp(escapeRegex(term), 'i');
      return [
        { title: regex },
        { 'destination.name': regex },
        { 'destination.city': regex },
        { 'destination.country': regex },
      ];
    };

    if (terms.length > 1) {
      postLookupMatch.$and = terms.map((term) => ({ $or: buildTermOr(term) }));
    } else {
      postLookupMatch.$or = buildTermOr(terms[0] || filters.search);
    }
  }

  if (Object.keys(postLookupMatch).length > 0) {
    pipeline.push({ $match: postLookupMatch });
  }

  pipeline.push(
    {
      $lookup: {
        from: 'bookings',
        let: { packageId: '$_id' },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ['$package', '$$packageId'] },
                  { $ne: ['$bookingStatus', 'Cancelled'] },
                ],
              },
            },
          },
          { $count: 'count' },
        ],
        as: 'bookingStats',
      },
    },
    {
      $addFields: {
        popularity: {
          $ifNull: [{ $arrayElemAt: ['$bookingStats.count', 0] }, 0],
        },
      },
    },
    {
      $project: {
        bookingStats: 0,
      },
    },
    {
      $sort: SORT_OPTIONS[filters.sortKey],
    },
    {
      $facet: {
        trips: [
          { $skip: (filters.page - 1) * filters.limit },
          { $limit: filters.limit },
        ],
        totalCount: [{ $count: 'count' }],
      },
    }
  );

  return pipeline;
}

async function executeTripQuery(req, res, next, options = {}) {
  try {
    const filters = parseTripQuery(req.query, options);
    const pipeline = buildTripAggregationPipeline(filters);
    const [result = { trips: [], totalCount: [] }] = await Package.aggregate(pipeline);

    const total = result.totalCount?.[0]?.count ?? 0;
    const totalPages = total === 0 ? 0 : Math.ceil(total / filters.limit);

    res.json({
      trips: result.trips ?? [],
      pagination: {
        total,
        page: filters.page,
        limit: filters.limit,
        totalPages,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/trips
 * Search, filter (budget, duration, category, availability), and sort trips.
 */
export function getTrips(req, res, next) {
  return executeTripQuery(req, res, next);
}

/**
 * GET /api/trips/popular
 * Retrieve trips sorted by popularity (highest booking count first).
 */
export function getPopularTrips(req, res, next) {
  return executeTripQuery(req, res, next, { forceSort: 'popularity' });
}

/**
 * GET /api/trips/:id
 * Retrieve a single trip with destination details, itineraries, and popularity count.
 */
export async function getTripById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new HttpError(400, 'Invalid trip ID format');
    }

    const trip = await Package.findById(id).populate('destination').lean();
    if (!trip) {
      throw new HttpError(404, 'Trip not found');
    }

    const [itineraries, popularity] = await Promise.all([
      Itinerary.find({ package: id }).sort({ dayNumber: 1 }).lean(),
      Booking.countDocuments({
        package: id,
        bookingStatus: { $ne: 'Cancelled' },
      }),
    ]);

    res.json({
      trip: {
        ...trip,
        popularity,
        itineraries,
      },
    });
  } catch (error) {
    next(error);
  }
}

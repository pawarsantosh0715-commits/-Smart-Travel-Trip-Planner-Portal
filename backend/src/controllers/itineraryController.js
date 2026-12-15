import mongoose from 'mongoose';
import Package from '../models/Package.js';
import Itinerary from '../models/Itinerary.js';
import CustomItinerary from '../models/CustomItinerary.js';

const ALLOWED_MEALS = ['None', 'Breakfast', 'Lunch', 'Dinner', 'All Meals'];
const ALLOWED_HOTEL_TIERS = ['Standard', 'Deluxe', 'Luxury'];
const HOTEL_TIER_DAILY_SURCHARGE = {
  Standard: 0,
  Deluxe: 50,
  Luxury: 120,
};
const CAB_ADDON_DAILY_RATE = 40;

class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

function validateObjectId(id, label = 'ID') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new HttpError(400, `Invalid ${label} format`);
  }
}

function validateAndNormalizeDays(days) {
  if (!Array.isArray(days) || days.length === 0) {
    throw new HttpError(400, 'days must be a non-empty array');
  }

  const seenDayNumbers = new Set();
  const normalized = days.map((item, index) => {
    if (!item || typeof item !== 'object') {
      throw new HttpError(400, `days[${index}] must be an object`);
    }

    const dayNumber = Number(item.dayNumber);
    if (!Number.isInteger(dayNumber) || dayNumber < 1) {
      throw new HttpError(400, `days[${index}].dayNumber must be a positive integer`);
    }
    if (seenDayNumbers.has(dayNumber)) {
      throw new HttpError(400, `Duplicate dayNumber ${dayNumber} in schedule`);
    }
    seenDayNumbers.add(dayNumber);

    const activityTitle =
      typeof item.activityTitle === 'string' ? item.activityTitle.trim() : '';
    if (!activityTitle) {
      throw new HttpError(400, `days[${index}].activityTitle is required`);
    }
    if (activityTitle.length > 150) {
      throw new HttpError(400, `days[${index}].activityTitle cannot exceed 150 characters`);
    }

    const mealIncluded = item.mealIncluded ?? 'Breakfast';
    if (!ALLOWED_MEALS.includes(mealIncluded)) {
      throw new HttpError(
        400,
        `days[${index}].mealIncluded must be one of: ${ALLOWED_MEALS.join(', ')}`
      );
    }

    const estimatedCost =
      item.estimatedCost === undefined ? 0 : Number(item.estimatedCost);
    if (!Number.isFinite(estimatedCost) || estimatedCost < 0) {
      throw new HttpError(
        400,
        `days[${index}].estimatedCost must be a non-negative number`
      );
    }

    const stayLocation =
      typeof item.stayLocation === 'string' ? item.stayLocation.trim() : undefined;
    if (stayLocation && stayLocation.length > 120) {
      throw new HttpError(400, `days[${index}].stayLocation cannot exceed 120 characters`);
    }

    return {
      dayNumber,
      activityTitle,
      activityDescription:
        typeof item.activityDescription === 'string'
          ? item.activityDescription.trim()
          : undefined,
      mealIncluded,
      stayLocation,
      estimatedCost,
    };
  });

  normalized.sort((a, b) => a.dayNumber - b.dayNumber);
  return normalized;
}

function validateCommonOptions(body, { partial = false } = {}) {
  const result = {};

  if (!partial || body.title !== undefined) {
    if (body.title !== undefined) {
      if (typeof body.title !== 'string') {
        throw new HttpError(400, 'title must be a string');
      }
      const trimmed = body.title.trim();
      if (trimmed.length > 150) {
        throw new HttpError(400, 'title cannot exceed 150 characters');
      }
      result.title = trimmed;
    }
  }

  if (!partial || body.travelers !== undefined) {
    const travelers = body.travelers === undefined ? 1 : Number(body.travelers);
    if (!Number.isInteger(travelers) || travelers < 1) {
      throw new HttpError(400, 'travelers must be a positive integer');
    }
    result.travelers = travelers;
  }

  if (!partial || body.hotelTier !== undefined) {
    const hotelTier = body.hotelTier ?? 'Standard';
    if (!ALLOWED_HOTEL_TIERS.includes(hotelTier)) {
      throw new HttpError(
        400,
        `hotelTier must be one of: ${ALLOWED_HOTEL_TIERS.join(', ')}`
      );
    }
    result.hotelTier = hotelTier;
  }

  if (!partial || body.cabAddon !== undefined) {
    const cabAddon = body.cabAddon === undefined ? false : body.cabAddon;
    if (typeof cabAddon !== 'boolean') {
      throw new HttpError(400, 'cabAddon must be a boolean');
    }
    result.cabAddon = cabAddon;
  }

  if (body.notes !== undefined) {
    if (typeof body.notes !== 'string') {
      throw new HttpError(400, 'notes must be a string');
    }
    if (body.notes.trim().length > 1000) {
      throw new HttpError(400, 'notes cannot exceed 1000 characters');
    }
    result.notes = body.notes.trim();
  }

  return result;
}

export function buildItemizedBreakdown({
  pkg,
  days = [],
  travelers = 1,
  hotelTier = 'Standard',
  cabAddon = false,
}) {
  const sortedDays = [...days].sort((a, b) => a.dayNumber - b.dayNumber);
  const totalDays = sortedDays.length;
  const basePackagePricePerPerson = pkg?.pricePerPerson ?? 0;
  const basePackageTotal = basePackagePricePerPerson * travelers;
  const hotelUpgradeCost =
    (HOTEL_TIER_DAILY_SURCHARGE[hotelTier] ?? 0) * totalDays * travelers;
  const cabAddonCost = cabAddon ? CAB_ADDON_DAILY_RATE * totalDays : 0;
  const activitiesCost = sortedDays.reduce(
    (sum, day) => sum + (Number(day.estimatedCost) || 0),
    0
  );
  const grandTotal =
    basePackageTotal + hotelUpgradeCost + cabAddonCost + activitiesCost;

  return {
    totalDays,
    travelers,
    basePackagePricePerPerson,
    basePackageTotal,
    hotelTier,
    hotelUpgradeCost,
    cabAddon,
    cabAddonCost,
    activitiesCost,
    grandTotal,
    days: sortedDays.map((day) => ({
      dayNumber: day.dayNumber,
      activityTitle: day.activityTitle,
      activityDescription: day.activityDescription ?? null,
      mealIncluded: day.mealIncluded ?? 'Breakfast',
      stayLocation: day.stayLocation ?? null,
      estimatedCost: Number(day.estimatedCost) || 0,
    })),
  };
}

/**
 * POST /api/itineraries
 * Save a custom day-by-day trip schedule and return its itemized breakdown.
 */
export async function createCustomItinerary(req, res, next) {
  try {
    const { packageId, userId, days } = req.body ?? {};
    if (!packageId) {
      throw new HttpError(400, 'packageId is required');
    }
    validateObjectId(packageId, 'packageId');

    if (userId !== undefined && userId !== null && userId !== '') {
      validateObjectId(userId, 'userId');
    }

    const pkg = await Package.findById(packageId).lean();
    if (!pkg) {
      throw new HttpError(404, 'Package not found');
    }

    const normalizedDays = validateAndNormalizeDays(days);
    const options = validateCommonOptions(req.body ?? {});

    const created = await CustomItinerary.create({
      package: packageId,
      ...(userId ? { user: userId } : {}),
      title: options.title || `${pkg.title} (Custom)`,
      travelers: options.travelers,
      hotelTier: options.hotelTier,
      cabAddon: options.cabAddon,
      days: normalizedDays,
      ...(options.notes !== undefined ? { notes: options.notes } : {}),
    });

    const itinerary = created.toObject ? created.toObject() : created;
    const itemizedBreakdown = buildItemizedBreakdown({
      pkg,
      days: itinerary.days,
      travelers: itinerary.travelers,
      hotelTier: itinerary.hotelTier,
      cabAddon: itinerary.cabAddon,
    });

    res.status(201).json({
      itinerary,
      itemizedBreakdown,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/itineraries
 * List saved custom itineraries with optional userId/packageId filters and pagination.
 */
export async function listCustomItineraries(req, res, next) {
  try {
    const filter = {};
    if (req.query.userId) {
      validateObjectId(req.query.userId, 'userId');
      filter.user = req.query.userId;
    }
    if (req.query.packageId) {
      validateObjectId(req.query.packageId, 'packageId');
      filter.package = req.query.packageId;
    }

    const page = req.query.page === undefined ? 1 : Number(req.query.page);
    const limit = req.query.limit === undefined ? 10 : Number(req.query.limit);
    if (!Number.isInteger(page) || page < 1) {
      throw new HttpError(400, 'page must be a positive integer');
    }
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw new HttpError(400, 'limit must be an integer between 1 and 100');
    }

    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      CustomItinerary.find(filter)
        .populate('package')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      CustomItinerary.countDocuments(filter),
    ]);

    const itineraries = items.map((item) => ({
      ...item,
      itemizedBreakdown: buildItemizedBreakdown({
        pkg: item.package,
        days: item.days,
        travelers: item.travelers,
        hotelTier: item.hotelTier,
        cabAddon: item.cabAddon,
      }),
    }));

    res.json({
      itineraries,
      pagination: {
        total,
        page,
        limit,
        totalPages: total === 0 ? 0 : Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/itineraries/package/:packageId
 * Retrieve the default itemized day-by-day itinerary breakdown for a package.
 */
export async function getPackageItineraryBreakdown(req, res, next) {
  try {
    const { packageId } = req.params;
    validateObjectId(packageId, 'packageId');

    const pkg = await Package.findById(packageId).populate('destination').lean();
    if (!pkg) {
      throw new HttpError(404, 'Package not found');
    }

    const days = await Itinerary.find({ package: packageId })
      .sort({ dayNumber: 1 })
      .lean();

    const itemizedBreakdown = buildItemizedBreakdown({
      pkg,
      days,
      travelers: 1,
      hotelTier: 'Standard',
      cabAddon: false,
    });

    res.json({
      package: pkg,
      itemizedBreakdown,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/itineraries/:id
 * Retrieve a single saved custom itinerary with its itemized breakdown.
 */
export async function getCustomItineraryById(req, res, next) {
  try {
    const { id } = req.params;
    validateObjectId(id, 'itinerary ID');

    const itinerary = await CustomItinerary.findById(id)
      .populate({
        path: 'package',
        populate: { path: 'destination' },
      })
      .lean();

    if (!itinerary) {
      throw new HttpError(404, 'Custom itinerary not found');
    }

    const itemizedBreakdown = buildItemizedBreakdown({
      pkg: itinerary.package,
      days: itinerary.days,
      travelers: itinerary.travelers,
      hotelTier: itinerary.hotelTier,
      cabAddon: itinerary.cabAddon,
    });

    res.json({
      itinerary,
      itemizedBreakdown,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/itineraries/:id
 * Update a saved custom day-by-day trip schedule.
 */
export async function updateCustomItinerary(req, res, next) {
  try {
    const { id } = req.params;
    validateObjectId(id, 'itinerary ID');

    const existing = await CustomItinerary.findById(id).lean();
    if (!existing) {
      throw new HttpError(404, 'Custom itinerary not found');
    }

    const updates = validateCommonOptions(req.body ?? {}, { partial: true });
    if (req.body?.days !== undefined) {
      updates.days = validateAndNormalizeDays(req.body.days);
    }

    const updated = await CustomItinerary.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    )
      .populate('package')
      .lean();

    const itemizedBreakdown = buildItemizedBreakdown({
      pkg: updated.package,
      days: updated.days,
      travelers: updated.travelers,
      hotelTier: updated.hotelTier,
      cabAddon: updated.cabAddon,
    });

    res.json({
      itinerary: updated,
      itemizedBreakdown,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/itineraries/:id
 * Delete a saved custom itinerary.
 */
export async function deleteCustomItinerary(req, res, next) {
  try {
    const { id } = req.params;
    validateObjectId(id, 'itinerary ID');

    const deleted = await CustomItinerary.findByIdAndDelete(id).lean();
    if (!deleted) {
      throw new HttpError(404, 'Custom itinerary not found');
    }

    res.json({ message: 'Custom itinerary deleted successfully' });
  } catch (error) {
    next(error);
  }
}

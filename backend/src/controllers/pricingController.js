import mongoose from 'mongoose';
import Package from '../models/Package.js';
import Booking from '../models/Booking.js';

export const HOTEL_TIER_RATES = {
  Standard: 0,
  Deluxe: 1000,
  Luxury: 2500,
};

export const CAB_ADDON_DAILY_RATE = 1200;
export const GST_RATE = 0.05;

class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

function roundCurrency(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function validateObjectId(id, label = 'ID') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new HttpError(400, `Invalid ${label} format`);
  }
}

function parsePositiveInt(raw, name, fallback) {
  if (raw === undefined || raw === null || raw === '') {
    if (fallback !== undefined) return fallback;
    throw new HttpError(400, `${name} is required`);
  }
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new HttpError(400, `${name} must be a positive integer`);
  }
  return parsed;
}

function parseTravelDate(raw) {
  if (raw === undefined || raw === null || raw === '') {
    return null;
  }
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    throw new HttpError(400, 'travelDate must be a valid date');
  }

  const todayUtc = new Date();
  todayUtc.setUTCHours(0, 0, 0, 0);

  const dateUtc = new Date(parsed);
  dateUtc.setUTCHours(0, 0, 0, 0);

  if (dateUtc < todayUtc) {
    throw new HttpError(400, 'travelDate cannot be in the past');
  }

  return dateUtc;
}

export function getGroupDiscountRate(numTravelers) {
  if (numTravelers >= 7) return 0.15;
  if (numTravelers >= 4) return 0.1;
  return 0;
}

export function calculateTripPricing({
  pricePerPerson,
  durationDays,
  numTravelers,
  hotelTier = 'Standard',
  cabAddon = false,
}) {
  const hotelUpgradePerPersonPerDay = HOTEL_TIER_RATES[hotelTier] ?? 0;
  const basePackageTotal = roundCurrency(pricePerPerson * numTravelers);
  const hotelUpgradeCost = roundCurrency(
    hotelUpgradePerPersonPerDay * durationDays * numTravelers
  );
  const cabAddonPerDay = cabAddon ? CAB_ADDON_DAILY_RATE : 0;
  const cabAddonCost = roundCurrency(cabAddonPerDay * durationDays);

  const subtotal = roundCurrency(
    basePackageTotal + hotelUpgradeCost + cabAddonCost
  );

  const groupDiscountRate = getGroupDiscountRate(numTravelers);
  const groupDiscountAmount = roundCurrency(subtotal * groupDiscountRate);
  const taxableAmount = roundCurrency(subtotal - groupDiscountAmount);
  const gstAmount = roundCurrency(taxableAmount * GST_RATE);
  const grandTotal = roundCurrency(taxableAmount + gstAmount);

  return {
    currency: 'INR',
    durationDays,
    numTravelers,
    basePackagePricePerPerson: pricePerPerson,
    basePackageTotal,
    hotelTier,
    hotelUpgradePerPersonPerDay,
    hotelUpgradeCost,
    cabAddon,
    cabAddonPerDay,
    cabAddonCost,
    subtotal,
    groupDiscountRate,
    groupDiscountPercent: Math.round(groupDiscountRate * 100),
    groupDiscountAmount,
    taxableAmount,
    gstRate: GST_RATE,
    gstPercent: Math.round(GST_RATE * 100),
    gstAmount,
    grandTotal,
  };
}

export async function checkPackageAvailability({
  pkg,
  numTravelers,
  travelDate = null,
}) {
  const maxGroupSize = pkg.maxGroupSize ?? 20;

  if (!pkg.isAvailable) {
    return {
      isAvailable: false,
      maxGroupSize,
      bookedTravelers: 0,
      remainingSeats: 0,
      requestedTravelers: numTravelers,
      travelDate: travelDate ? travelDate.toISOString().slice(0, 10) : null,
      reason: 'Package is currently unavailable',
    };
  }

  let bookedTravelers = 0;
  if (travelDate) {
    const startOfDay = new Date(travelDate);
    startOfDay.setUTCHours(0, 0, 0, 0);
    const endOfDay = new Date(travelDate);
    endOfDay.setUTCHours(23, 59, 59, 999);

    const [stats] = await Booking.aggregate([
      {
        $match: {
          package: pkg._id,
          travelDate: { $gte: startOfDay, $lte: endOfDay },
          bookingStatus: { $ne: 'Cancelled' },
        },
      },
      {
        $group: {
          _id: null,
          totalTravelers: { $sum: '$numTravelers' },
        },
      },
    ]);

    bookedTravelers = stats?.totalTravelers ?? 0;
  }

  const remainingSeats = Math.max(0, maxGroupSize - bookedTravelers);
  const isAvailable = numTravelers <= remainingSeats;

  return {
    isAvailable,
    maxGroupSize,
    bookedTravelers,
    remainingSeats,
    requestedTravelers: numTravelers,
    travelDate: travelDate ? travelDate.toISOString().slice(0, 10) : null,
    reason: isAvailable
      ? null
      : `Only ${remainingSeats} seat(s) remaining for the selected criteria`,
  };
}

/**
 * POST /api/pricing/calculate
 * Server-side pricing calculation (hotel tiers, cab add-ons, group discounts, GST)
 * combined with group-size & travel-date availability verification.
 */
export async function calculatePricing(req, res, next) {
  try {
    const body = req.method === 'GET' ? req.query ?? {} : req.body ?? {};
    const { packageId } = body;

    if (!packageId) {
      throw new HttpError(400, 'packageId is required');
    }
    validateObjectId(packageId, 'packageId');

    const numTravelers = parsePositiveInt(
      body.numTravelers ?? body.travelers,
      'numTravelers',
      1
    );

    const hotelTier = body.hotelTier ?? 'Standard';
    if (!Object.prototype.hasOwnProperty.call(HOTEL_TIER_RATES, hotelTier)) {
      throw new HttpError(
        400,
        `hotelTier must be one of: ${Object.keys(HOTEL_TIER_RATES).join(', ')}`
      );
    }

    let cabAddon = body.cabAddon === undefined ? false : body.cabAddon;
    if (req.method === 'GET' && typeof cabAddon === 'string') {
      if (cabAddon === 'true') cabAddon = true;
      else if (cabAddon === 'false') cabAddon = false;
    }
    if (typeof cabAddon !== 'boolean') {
      throw new HttpError(400, 'cabAddon must be a boolean');
    }

    const travelDate = parseTravelDate(body.travelDate);

    const pkg = await Package.findById(packageId).lean();
    if (!pkg) {
      throw new HttpError(404, 'Package not found');
    }

    const [availability, pricing] = await Promise.all([
      checkPackageAvailability({ pkg, numTravelers, travelDate }),
      Promise.resolve(
        calculateTripPricing({
          pricePerPerson: pkg.pricePerPerson,
          durationDays: pkg.durationDays,
          numTravelers,
          hotelTier,
          cabAddon,
        })
      ),
    ]);

    res.json({
      package: {
        _id: pkg._id,
        title: pkg.title,
        durationDays: pkg.durationDays,
        pricePerPerson: pkg.pricePerPerson,
        maxGroupSize: pkg.maxGroupSize,
        isAvailable: pkg.isAvailable,
      },
      availability,
      pricing,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/pricing/availability/:packageId
 * Check package availability for a requested traveler count and optional travelDate.
 */
export async function checkAvailability(req, res, next) {
  try {
    const { packageId } = req.params;
    validateObjectId(packageId, 'packageId');

    const numTravelers = parsePositiveInt(
      req.query.numTravelers ?? req.query.travelers,
      'numTravelers',
      1
    );
    const travelDate = parseTravelDate(req.query.travelDate);

    const pkg = await Package.findById(packageId).lean();
    if (!pkg) {
      throw new HttpError(404, 'Package not found');
    }

    const availability = await checkPackageAvailability({
      pkg,
      numTravelers,
      travelDate,
    });

    res.json({
      packageId: pkg._id,
      title: pkg.title,
      availability,
    });
  } catch (error) {
    next(error);
  }
}

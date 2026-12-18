import crypto from 'node:crypto';
import mongoose from 'mongoose';
import Package from '../models/Package.js';
import Booking from '../models/Booking.js';
import { DESTINATIONS } from '../data/destinationsData.js';
import { calculateTripPricing, HOTEL_TIER_RATES } from './pricingController.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// In-memory atomic store for seed catalog bookings and offline DB mode
const inMemoryBookings = new Map();
const reservedSeatsByKey = new Map();

class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function generateBookingReference() {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `BK-${y}${m}${d}-${suffix}`;
}

export function clearInMemoryBookings() {
  inMemoryBookings.clear();
  reservedSeatsByKey.clear();
}

function parseTravelDate(raw) {
  if (!raw) {
    throw new HttpError(400, 'travelDate is required');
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

function validateTravelerDetails(raw) {
  const details = raw && typeof raw === 'object' ? raw : {};
  const fullName = typeof details.fullName === 'string' ? details.fullName.trim() : '';
  const email =
    typeof details.email === 'string' ? details.email.trim().toLowerCase() : '';
  const phone = typeof details.phone === 'string' ? details.phone.trim() : '';
  const specialRequests =
    typeof details.specialRequests === 'string' ? details.specialRequests.trim() : '';

  if (fullName.length < 2) {
    throw new HttpError(400, 'travelerDetails.fullName must be at least 2 characters');
  }
  if (!EMAIL_REGEX.test(email)) {
    throw new HttpError(400, 'travelerDetails.email must be a valid email address');
  }
  if (phone.length < 7 || phone.length > 20) {
    throw new HttpError(400, 'travelerDetails.phone must be between 7 and 20 characters');
  }
  if (specialRequests.length > 500) {
    throw new HttpError(400, 'travelerDetails.specialRequests cannot exceed 500 characters');
  }

  return { fullName, email, phone, specialRequests };
}

function findSeedPackage(packageId) {
  const numericId = Number(packageId);
  if (!Number.isInteger(numericId) || numericId <= 0) return null;

  for (const dest of DESTINATIONS) {
    const pkg = dest.packages.find((p) => p.package_id === numericId);
    if (pkg) {
      return { destination: dest, pkg };
    }
    if (dest.destination_id === numericId && dest.packages.length > 0) {
      return { destination: dest, pkg: dest.packages[0] };
    }
  }
  return null;
}

function getSeatKey(packageId, dateUtc) {
  return `${packageId}:${dateUtc.toISOString().slice(0, 10)}`;
}

/**
 * POST /api/bookings
 * Atomic booking checkout: validates availability, reserves seats, calculates
 * server-side pricing, and returns a unique Booking Reference ID.
 */
export async function createAtomicBooking(req, res, next) {
  try {
    const body = req.body ?? {};
    const { packageId, hotelTier = 'Standard', cabAddon = false } = body;

    if (!packageId) {
      throw new HttpError(400, 'packageId is required');
    }

    const numTravelers = Number(body.numTravelers);
    if (!Number.isInteger(numTravelers) || numTravelers < 1) {
      throw new HttpError(400, 'numTravelers must be a positive integer');
    }

    if (!Object.prototype.hasOwnProperty.call(HOTEL_TIER_RATES, hotelTier)) {
      throw new HttpError(
        400,
        `hotelTier must be one of: ${Object.keys(HOTEL_TIER_RATES).join(', ')}`
      );
    }

    if (typeof cabAddon !== 'boolean') {
      throw new HttpError(400, 'cabAddon must be a boolean');
    }

    const travelDate = parseTravelDate(body.travelDate);
    const travelerDetails = validateTravelerDetails(body.travelerDetails);
    const bookingReference = generateBookingReference();

    const isMongoId = mongoose.Types.ObjectId.isValid(packageId);
    const isDbReady = mongoose.connection.readyState === 1;

    if (isMongoId && isDbReady) {
      const pkg = await Package.findById(packageId).lean();
      if (!pkg) {
        throw new HttpError(404, 'Package not found');
      }
      if (!pkg.isAvailable) {
        throw new HttpError(409, 'This package is currently unavailable for booking');
      }

      const maxSeats = pkg.maxGroupSize ?? 20;
      const bookedAgg = await Booking.aggregate([
        {
          $match: {
            package: new mongoose.Types.ObjectId(packageId),
            travelDate,
            bookingStatus: { $ne: 'Cancelled' },
          },
        },
        { $group: { _id: null, total: { $sum: '$numTravelers' } } },
      ]);

      const alreadyBooked = bookedAgg[0]?.total ?? 0;
      const remainingSeats = Math.max(0, maxSeats - alreadyBooked);
      if (numTravelers > remainingSeats) {
        throw new HttpError(
          409,
          `Only ${remainingSeats} seat(s) remaining for the selected date`
        );
      }

      const pricingBreakdown = calculateTripPricing({
        pricePerPerson: pkg.pricePerPerson,
        durationDays: pkg.durationDays,
        numTravelers,
        hotelTier,
        cabAddon,
      });

      const created = await Booking.create({
        bookingReference,
        ...(req.user?.userId ? { user: req.user.userId } : {}),
        package: packageId,
        travelDate,
        numTravelers,
        hotelTier,
        cabAddon,
        travelerDetails,
        totalAmount: pricingBreakdown.grandTotal,
        bookingStatus: 'Confirmed',
        paymentStatus: 'Paid',
      });

      const bookingObj = created.toObject ? created.toObject() : created;
      return res.status(201).json({
        message: 'Booking confirmed',
        bookingReference,
        booking: bookingObj,
        pricingBreakdown,
      });
    }

    // Seed catalog / offline atomic reservation
    const seedMatch = findSeedPackage(packageId);
    if (!seedMatch) {
      throw new HttpError(404, 'Package not found');
    }

    const { destination, pkg } = seedMatch;
    if (!pkg.is_available) {
      throw new HttpError(409, 'This package is currently unavailable for booking');
    }

    const seatKey = getSeatKey(pkg.package_id, travelDate);
    const alreadyBooked = reservedSeatsByKey.get(seatKey) || 0;
    const remainingSeats = Math.max(0, pkg.max_group_size - alreadyBooked);

    if (numTravelers > remainingSeats) {
      throw new HttpError(
        409,
        `Only ${remainingSeats} seat(s) remaining for the selected date`
      );
    }

    // Atomic seat reservation update
    reservedSeatsByKey.set(seatKey, alreadyBooked + numTravelers);

    const pricingBreakdown = calculateTripPricing({
      pricePerPerson: pkg.price_per_person,
      durationDays: pkg.duration_days,
      numTravelers,
      hotelTier,
      cabAddon,
    });

    const booking = {
      id: crypto.randomUUID(),
      bookingReference,
      packageId: pkg.package_id,
      packageTitle: pkg.title,
      destinationName: destination.name,
      city: destination.city,
      country: destination.country,
      travelDate: travelDate.toISOString(),
      numTravelers,
      hotelTier,
      cabAddon,
      travelerDetails,
      totalAmount: pricingBreakdown.grandTotal,
      bookingStatus: 'Confirmed',
      paymentStatus: 'Paid',
      createdAt: new Date().toISOString(),
      seatKey,
    };

    inMemoryBookings.set(bookingReference, booking);

    return res.status(201).json({
      message: 'Booking confirmed',
      bookingReference,
      booking,
      pricingBreakdown,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/bookings
 * List bookings optionally filtered by email or bookingReference.
 */
export async function listBookings(req, res, next) {
  try {
    const emailFilter =
      typeof req.query.email === 'string' ? req.query.email.trim().toLowerCase() : '';
    const refFilter =
      typeof req.query.bookingReference === 'string'
        ? req.query.bookingReference.trim().toUpperCase()
        : '';

    const items = Array.from(inMemoryBookings.values())
      .filter((b) => (!emailFilter ? true : b.travelerDetails?.email === emailFilter))
      .filter((b) => (!refFilter ? true : b.bookingReference === refFilter))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return res.json({ count: items.length, bookings: items });
  } catch (error) {
    return next(error);
  }
}/**
 * GET /api/bookings/:reference
 * Fetch a single booking by its unique Booking Reference ID.
 */
export async function getBookingByReference(req, res, next) {
  try {
    const reference = String(req.params.reference || '').trim().toUpperCase();
    const localBooking = inMemoryBookings.get(reference);
    if (localBooking) {
      return res.json({ booking: localBooking });
    }

    if (mongoose.connection.readyState === 1) {
      const dbBooking = await Booking.findOne({ bookingReference: reference })
        .populate('package')
        .lean();
      if (dbBooking) {
        return res.json({ booking: dbBooking });
      }
    }

    throw new HttpError(404, 'Booking reference not found');
  } catch (error) {
    return next(error);
  }
}


/**
 * PATCH /api/bookings/:reference/cancel
 * Cancel a confirmed booking and release reserved seats atomically.
 */
export async function cancelBooking(req, res, next) {
  try {
    const reference = String(req.params.reference || '').trim().toUpperCase();
    const booking = inMemoryBookings.get(reference);

    if (!booking) {
      throw new HttpError(404, 'Booking reference not found');
    }
    if (booking.bookingStatus === 'Cancelled') {
      throw new HttpError(409, 'Booking is already cancelled');
    }

    booking.bookingStatus = 'Cancelled';
    booking.paymentStatus = 'Refunded';

    const currentSeats = reservedSeatsByKey.get(booking.seatKey) || 0;
    reservedSeatsByKey.set(
      booking.seatKey,
      Math.max(0, currentSeats - booking.numTravelers)
    );

    return res.json({
      message: 'Booking cancelled',
      bookingReference: booking.bookingReference,
      booking,
    });
  } catch (error) {
    return next(error);
  }
}

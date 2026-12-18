import crypto from 'node:crypto';
import mongoose from 'mongoose';
<<<<<<< HEAD
import Package from '../models/Package.js';
import Booking from '../models/Booking.js';
import { DESTINATIONS } from '../data/destinationsData.js';
import { calculateTripPricing, HOTEL_TIER_RATES } from './pricingController.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// In-memory atomic store for seed catalog bookings and offline DB mode
const inMemoryBookings = new Map();
const reservedSeatsByKey = new Map();

=======
import Booking from '../models/Booking.js';
import Package from '../models/Package.js';
import {
  HOTEL_TIER_RATES,
  calculateTripPricing,
} from './pricingController.js';

const REFERENCE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const ALLOWED_GENDERS = new Set(['Male', 'Female', 'Other', 'Prefer not to say']);
const ALLOWED_ID_TYPES = new Set([
  'Passport',
  'Aadhaar',
  'Driving License',
  'National ID',
  'Other',
]);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

>>>>>>> 3f31142665eaa24581f655e5cb905036adfb3410
class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

<<<<<<< HEAD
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
=======
export function generateBookingReference(date = new Date()) {
  const yyyy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(date.getUTCDate()).padStart(2, '0');

  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += REFERENCE_ALPHABET[crypto.randomInt(0, REFERENCE_ALPHABET.length)];
  }
  return `ST-${yyyy}${mm}${dd}-${suffix}`;
}

function parseTravelDateRequired(raw) {
  if (raw === undefined || raw === null || raw === '') {
>>>>>>> 3f31142665eaa24581f655e5cb905036adfb3410
    throw new HttpError(400, 'travelDate is required');
  }
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    throw new HttpError(400, 'travelDate must be a valid date');
  }
<<<<<<< HEAD
  const todayUtc = new Date();
  todayUtc.setUTCHours(0, 0, 0, 0);
=======

  const todayUtc = new Date();
  todayUtc.setUTCHours(0, 0, 0, 0);

>>>>>>> 3f31142665eaa24581f655e5cb905036adfb3410
  const dateUtc = new Date(parsed);
  dateUtc.setUTCHours(0, 0, 0, 0);

  if (dateUtc < todayUtc) {
    throw new HttpError(400, 'travelDate cannot be in the past');
  }
<<<<<<< HEAD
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
=======

  return dateUtc;
}

function validateTravelers(travelers, rawNumTravelers) {
  if (!Array.isArray(travelers) || travelers.length === 0) {
    throw new HttpError(400, 'travelers must be a non-empty array');
  }

  if (rawNumTravelers !== undefined && rawNumTravelers !== null && rawNumTravelers !== '') {
    const num = Number(rawNumTravelers);
    if (!Number.isInteger(num) || num < 1) {
      throw new HttpError(400, 'numTravelers must be a positive integer');
    }
    if (num !== travelers.length) {
      throw new HttpError(
        400,
        `numTravelers (${num}) must match travelers count (${travelers.length})`
      );
    }
  }

  return travelers.map((item, idx) => {
    if (!item || typeof item !== 'object') {
      throw new HttpError(400, `travelers[${idx}] must be an object`);
    }

    const fullName = typeof item.fullName === 'string' ? item.fullName.trim() : '';
    if (fullName.length < 2 || fullName.length > 100) {
      throw new HttpError(
        400,
        `travelers[${idx}].fullName must be between 2 and 100 characters`
      );
    }

    const age = Number(item.age);
    if (!Number.isFinite(age) || age < 0 || age > 120) {
      throw new HttpError(
        400,
        `travelers[${idx}].age must be a valid number between 0 and 120`
      );
    }

    const gender = item.gender ?? 'Prefer not to say';
    if (!ALLOWED_GENDERS.has(gender)) {
      throw new HttpError(
        400,
        `travelers[${idx}].gender must be one of: ${Array.from(ALLOWED_GENDERS).join(', ')}`
      );
    }

    const sanitized = {
      fullName,
      age,
      gender,
    };

    if (item.email !== undefined && item.email !== '') {
      const email = String(item.email).trim().toLowerCase();
      if (!EMAIL_REGEX.test(email)) {
        throw new HttpError(400, `travelers[${idx}].email is invalid`);
      }
      sanitized.email = email;
    }

    if (item.phone !== undefined && item.phone !== '') {
      sanitized.phone = String(item.phone).trim().slice(0, 20);
    }

    if (item.idType !== undefined && item.idType !== '') {
      if (!ALLOWED_ID_TYPES.has(item.idType)) {
        throw new HttpError(
          400,
          `travelers[${idx}].idType must be one of: ${Array.from(ALLOWED_ID_TYPES).join(', ')}`
        );
      }
      sanitized.idType = item.idType;
    }

    if (item.idNumber !== undefined && item.idNumber !== '') {
      sanitized.idNumber = String(item.idNumber).trim().slice(0, 50);
    }

    if (item.specialRequests !== undefined && item.specialRequests !== '') {
      sanitized.specialRequests = String(item.specialRequests).trim().slice(0, 300);
    }

    return sanitized;
  });
}

async function execWithSession(queryOrPromise, session, { lean = false } = {}) {
  let target = queryOrPromise;
  if (session && target && typeof target.session === 'function') {
    target = target.session(session);
  }
  if (lean && target && typeof target.lean === 'function') {
    target = target.lean();
  }
  return target;
}

async function generateUniqueReference(session) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const candidate = generateBookingReference();
    if (typeof Booking.exists !== 'function') {
      return candidate;
    }
    const existing = await execWithSession(
      Booking.exists({ bookingReference: candidate }),
      session
    );
    if (!existing) {
      return candidate;
    }
  }
  throw new HttpError(500, 'Unable to generate unique booking reference');
>>>>>>> 3f31142665eaa24581f655e5cb905036adfb3410
}

/**
 * POST /api/bookings
<<<<<<< HEAD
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

=======
 * Atomically creates a tour booking inside a MongoDB transaction:
 * verifies package & remaining seat availability, computes server-side pricing,
 * generates a unique Booking Reference ID, and records traveler details.
 */
export async function createBooking(req, res, next) {
  try {
    const body = req.body ?? {};
    const { packageId } = body;

    if (!packageId || !mongoose.Types.ObjectId.isValid(packageId)) {
      throw new HttpError(400, 'Valid packageId is required');
    }

    const travelDate = parseTravelDateRequired(body.travelDate);
    const travelers = validateTravelers(body.travelers, body.numTravelers);
    const numTravelers = travelers.length;

    const hotelTier = body.hotelTier ?? 'Standard';
>>>>>>> 3f31142665eaa24581f655e5cb905036adfb3410
    if (!Object.prototype.hasOwnProperty.call(HOTEL_TIER_RATES, hotelTier)) {
      throw new HttpError(
        400,
        `hotelTier must be one of: ${Object.keys(HOTEL_TIER_RATES).join(', ')}`
      );
    }

<<<<<<< HEAD
=======
    const cabAddon = body.cabAddon === undefined ? false : body.cabAddon;
>>>>>>> 3f31142665eaa24581f655e5cb905036adfb3410
    if (typeof cabAddon !== 'boolean') {
      throw new HttpError(400, 'cabAddon must be a boolean');
    }

<<<<<<< HEAD
    const travelDate = parseTravelDate(body.travelDate);
    const travelerDetails = validateTravelerDetails(body.travelerDetails);
    const bookingReference = generateBookingReference();

    const isMongoId = mongoose.Types.ObjectId.isValid(packageId);
    const isDbReady = mongoose.connection.readyState === 1;

    if (isMongoId && isDbReady) {
      const pkg = await Package.findById(packageId).lean();
=======
    let contactEmail;
    if (body.contactEmail !== undefined && body.contactEmail !== '') {
      contactEmail = String(body.contactEmail).trim().toLowerCase();
      if (!EMAIL_REGEX.test(contactEmail)) {
        throw new HttpError(400, 'contactEmail is invalid');
      }
    } else if (req.user?.email) {
      contactEmail = String(req.user.email).trim().toLowerCase();
    }

    const contactPhone =
      body.contactPhone !== undefined && body.contactPhone !== ''
        ? String(body.contactPhone).trim().slice(0, 20)
        : undefined;

    const specialRequests =
      body.specialRequests !== undefined && body.specialRequests !== ''
        ? String(body.specialRequests).trim().slice(0, 500)
        : undefined;

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const pkg = await execWithSession(Package.findById(packageId), session, {
        lean: true,
      });

>>>>>>> 3f31142665eaa24581f655e5cb905036adfb3410
      if (!pkg) {
        throw new HttpError(404, 'Package not found');
      }
      if (!pkg.isAvailable) {
<<<<<<< HEAD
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
=======
        throw new HttpError(409, 'Package is currently unavailable');
      }

      const startOfDay = new Date(travelDate);
      startOfDay.setUTCHours(0, 0, 0, 0);
      const endOfDay = new Date(travelDate);
      endOfDay.setUTCHours(23, 59, 59, 999);

      const aggResult = await execWithSession(
        Booking.aggregate([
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
        ]),
        session
      );

      const bookedTravelers = aggResult?.[0]?.totalTravelers ?? 0;
      const maxGroupSize = pkg.maxGroupSize ?? 20;
      const remainingSeats = Math.max(0, maxGroupSize - bookedTravelers);

      if (numTravelers > remainingSeats) {
        throw new HttpError(
          409,
          `Only ${remainingSeats} seat(s) remaining for the selected travelDate`
        );
      }

      const pricing = calculateTripPricing({
>>>>>>> 3f31142665eaa24581f655e5cb905036adfb3410
        pricePerPerson: pkg.pricePerPerson,
        durationDays: pkg.durationDays,
        numTravelers,
        hotelTier,
        cabAddon,
      });

<<<<<<< HEAD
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
=======
      const bookingReference = await generateUniqueReference(session);

      const bookingDoc = {
        bookingReference,
        user: req.user.userId,
        package: pkg._id,
        travelDate,
        numTravelers,
        travelers,
        hotelTier,
        cabAddon,
        pricingBreakdown: {
          currency: pricing.currency,
          basePackageTotal: pricing.basePackageTotal,
          hotelUpgradeCost: pricing.hotelUpgradeCost,
          cabAddonCost: pricing.cabAddonCost,
          subtotal: pricing.subtotal,
          groupDiscountPercent: pricing.groupDiscountPercent,
          groupDiscountAmount: pricing.groupDiscountAmount,
          taxableAmount: pricing.taxableAmount,
          gstAmount: pricing.gstAmount,
          grandTotal: pricing.grandTotal,
        },
        totalAmount: pricing.grandTotal,
        contactEmail,
        contactPhone,
        specialRequests,
        bookingStatus: 'Confirmed',
        paymentStatus: 'Unpaid',
      };

      const createdResult = await Booking.create([bookingDoc], { session });
      const createdBooking = Array.isArray(createdResult)
        ? createdResult[0]
        : createdResult;

      await session.commitTransaction();

      return res.status(201).json({
        message: 'Booking confirmed successfully',
        booking: createdBooking?.toObject
          ? createdBooking.toObject()
          : createdBooking,
        availability: {
          maxGroupSize,
          bookedTravelersBefore: bookedTravelers,
          remainingSeatsAfter: remainingSeats - numTravelers,
        },
      });
    } catch (txError) {
      await session.abortTransaction().catch(() => {});
      if (txError?.code === 11000) {
        throw new HttpError(409, 'Booking reference collision, please retry');
      }
      throw txError;
    } finally {
      await session.endSession();
    }
>>>>>>> 3f31142665eaa24581f655e5cb905036adfb3410
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/bookings
<<<<<<< HEAD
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
=======
 * Returns bookings for the authenticated user (or all bookings for admin when ?all=true).
 */
export async function getMyBookings(req, res, next) {
  try {
    const filter =
      req.user.role === 'admin' && req.query.all === 'true'
        ? {}
        : { user: req.user.userId };

    let query = Booking.find(filter);
    if (query && typeof query.populate === 'function') {
      query = query.populate('package', 'title durationDays pricePerPerson');
    }
    if (query && typeof query.sort === 'function') {
      query = query.sort({ createdAt: -1 });
    }
    if (query && typeof query.lean === 'function') {
      query = query.lean();
    }

    const bookings = await query;
    return res.json({ count: bookings.length, bookings });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/bookings/:referenceOrId
 * Retrieves a booking by bookingReference (e.g. ST-20261218-ABC123) or ObjectId.
 */
export async function getBookingByReference(req, res, next) {
  try {
    const { referenceOrId } = req.params;
    const isObjectId = mongoose.Types.ObjectId.isValid(referenceOrId);
    const filter = isObjectId
      ? { _id: referenceOrId }
      : { bookingReference: String(referenceOrId).trim().toUpperCase() };

    let query = Booking.findOne(filter);
    if (query && typeof query.populate === 'function') {
      query = query.populate('package', 'title durationDays pricePerPerson');
    }
    if (query && typeof query.lean === 'function') {
      query = query.lean();
    }

    const booking = await query;
    if (!booking) {
      throw new HttpError(404, 'Booking not found');
    }

    const ownerId = String(booking.user?._id ?? booking.user);
    if (req.user.role !== 'admin' && ownerId !== String(req.user.userId)) {
      throw new HttpError(403, 'Not authorized to view this booking');
    }

    return res.json({ booking });
>>>>>>> 3f31142665eaa24581f655e5cb905036adfb3410
  } catch (error) {
    return next(error);
  }
}

<<<<<<< HEAD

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
=======
/**
 * PATCH /api/bookings/:referenceOrId/cancel
 * Cancels a booking inside a transaction.
 */
export async function cancelBooking(req, res, next) {
  try {
    const { referenceOrId } = req.params;
    const isObjectId = mongoose.Types.ObjectId.isValid(referenceOrId);
    const filter = isObjectId
      ? { _id: referenceOrId }
      : { bookingReference: String(referenceOrId).trim().toUpperCase() };

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const booking = await execWithSession(Booking.findOne(filter), session);
      if (!booking) {
        throw new HttpError(404, 'Booking not found');
      }

      const ownerId = String(booking.user?._id ?? booking.user);
      if (req.user.role !== 'admin' && ownerId !== String(req.user.userId)) {
        throw new HttpError(403, 'Not authorized to cancel this booking');
      }

      if (booking.bookingStatus === 'Cancelled') {
        throw new HttpError(409, 'Booking is already cancelled');
      }

      booking.bookingStatus = 'Cancelled';
      if (booking.paymentStatus === 'Paid') {
        booking.paymentStatus = 'Refunded';
      }

      await booking.save({ session });
      await session.commitTransaction();

      return res.json({
        message: 'Booking cancelled successfully',
        booking: booking?.toObject ? booking.toObject() : booking,
      });
    } catch (txError) {
      await session.abortTransaction().catch(() => {});
      throw txError;
    } finally {
      await session.endSession();
    }
>>>>>>> 3f31142665eaa24581f655e5cb905036adfb3410
  } catch (error) {
    return next(error);
  }
}

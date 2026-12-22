import crypto from 'node:crypto';
import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Package from '../models/Package.js';
import { DESTINATIONS } from '../data/destinationsData.js';
import {
  HOTEL_TIER_RATES,
  calculateTripPricing,
} from './pricingController.js';

const seedBookings = new Map();
const seedReservedSeats = new Map();

function findSeedPackage(packageId) {
  const numericId = Number(packageId);
  if (!Number.isInteger(numericId) || numericId <= 0) return null;
  for (const dest of DESTINATIONS) {
    const pkg = dest.packages.find((p) => p.package_id === numericId);
    if (pkg) return { destination: dest, pkg };
    if (dest.destination_id === numericId && dest.packages.length > 0) {
      return { destination: dest, pkg: dest.packages[0] };
    }
  }
  return null;
}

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

class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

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
}

/**
 * POST /api/bookings
 * Atomically creates a tour booking inside a MongoDB transaction:
 * verifies package & remaining seat availability, computes server-side pricing,
 * generates a unique Booking Reference ID, and records traveler details.
 */
export async function createBooking(req, res, next) {
  try {
    const body = req.body ?? {};
    const { packageId } = body;

    const isMongoId = Boolean(packageId && mongoose.Types.ObjectId.isValid(packageId));
    const seedMatch = !isMongoId ? findSeedPackage(packageId) : null;

    if (!isMongoId && !seedMatch) {
      throw new HttpError(400, 'Valid packageId is required');
    }

    const travelDate = parseTravelDateRequired(body.travelDate);
    const travelers = validateTravelers(body.travelers, body.numTravelers);
    const numTravelers = travelers.length;

    const hotelTier = body.hotelTier ?? 'Standard';
    if (!Object.prototype.hasOwnProperty.call(HOTEL_TIER_RATES, hotelTier)) {
      throw new HttpError(
        400,
        `hotelTier must be one of: ${Object.keys(HOTEL_TIER_RATES).join(', ')}`
      );
    }

    const cabAddon = body.cabAddon === undefined ? false : body.cabAddon;
    if (typeof cabAddon !== 'boolean') {
      throw new HttpError(400, 'cabAddon must be a boolean');
    }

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

    if (seedMatch) {
      const { destination, pkg } = seedMatch;
      if (!pkg.is_available) {
        throw new HttpError(409, 'Package is currently unavailable');
      }

      const seatKey = `${pkg.package_id}:${travelDate.toISOString().slice(0, 10)}`;
      const alreadyBooked = seedReservedSeats.get(seatKey) || 0;
      const remainingSeats = Math.max(0, pkg.max_group_size - alreadyBooked);
      if (numTravelers > remainingSeats) {
        throw new HttpError(
          409,
          `Only ${remainingSeats} seat(s) remaining for the selected date`
        );
      }

      seedReservedSeats.set(seatKey, alreadyBooked + numTravelers);

      const pricingBreakdown = calculateTripPricing({
        pricePerPerson: pkg.price_per_person,
        durationDays: pkg.duration_days,
        numTravelers,
        hotelTier,
        cabAddon,
      });

      const bookingReference = generateBookingReference();
      const booking = {
        _id: crypto.randomUUID(),
        bookingReference,
        user: req.user.userId,
        package: {
          _id: String(pkg.package_id),
          title: pkg.title,
          durationDays: pkg.duration_days,
          pricePerPerson: pkg.price_per_person,
        },
        destinationName: destination.name,
        travelDate,
        numTravelers,
        travelers,
        hotelTier,
        cabAddon,
        pricingBreakdown: {
          currency: pricingBreakdown.currency,
          basePackageTotal: pricingBreakdown.basePackageTotal,
          hotelUpgradeCost: pricingBreakdown.hotelUpgradeCost,
          cabAddonCost: pricingBreakdown.cabAddonCost,
          subtotal: pricingBreakdown.subtotal,
          groupDiscountPercent: pricingBreakdown.groupDiscountPercent,
          groupDiscountAmount: pricingBreakdown.groupDiscountAmount,
          taxableAmount: pricingBreakdown.taxableAmount,
          gstAmount: pricingBreakdown.gstAmount,
          grandTotal: pricingBreakdown.grandTotal,
        },
        totalAmount: pricingBreakdown.grandTotal,
        contactEmail,
        contactPhone,
        specialRequests,
        bookingStatus: 'Pending',
        paymentStatus: 'Unpaid',
        createdAt: new Date().toISOString(),
      };

      seedBookings.set(bookingReference, booking);

      return res.status(201).json({
        message: 'Booking request submitted',
        bookingReference,
        booking,
        pricingBreakdown,
      });
    }

    const executeMongoBooking = async (session) => {
      const pkg = await execWithSession(Package.findById(packageId), session, {
        lean: true,
      });

      if (!pkg) {
        throw new HttpError(404, 'Package not found');
      }
      if (!pkg.isAvailable) {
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
        pricePerPerson: pkg.pricePerPerson,
        durationDays: pkg.durationDays,
        numTravelers,
        hotelTier,
        cabAddon,
      });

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
        bookingStatus: 'Pending',
        paymentStatus: 'Unpaid',
      };

      const createdResult = session
        ? await Booking.create([bookingDoc], { session })
        : await Booking.create(bookingDoc);
      const createdBooking = Array.isArray(createdResult)
        ? createdResult[0]
        : createdResult;

      return {
        bookingReference,
        booking: createdBooking?.toObject
          ? createdBooking.toObject()
          : createdBooking,
        pricingBreakdown: pricing,
        availability: {
          maxGroupSize,
          bookedTravelersBefore: bookedTravelers,
          remainingSeatsAfter: remainingSeats - numTravelers,
        },
      };
    };

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const payload = await executeMongoBooking(session);
      await session.commitTransaction();

      return res.status(201).json({
        message: 'Booking confirmed successfully',
        ...payload,
      });
    } catch (txError) {
      await session.abortTransaction().catch(() => { });
      const isStandaloneTxError =
        txError?.code === 20 ||
        String(txError?.message || '').includes('replica set');
      if (isStandaloneTxError) {
        const payload = await executeMongoBooking(null);
        return res.status(201).json({
          message: 'Booking confirmed successfully',
          ...payload,
        });
      }
      if (txError?.code === 11000) {
        throw new HttpError(409, 'Booking reference collision, please retry');
      }
      throw txError;
    } finally {
      await session.endSession();
    }
  } catch (error) {
    return next(error);
  }
}

const ALLOWED_BOOKING_HISTORY_TYPES = new Set(['all', 'upcoming', 'past']);
const ALLOWED_BOOKING_STATUSES = new Set(['Pending', 'Confirmed', 'Cancelled']);

function getUtcTodayStart() {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  return today;
}

function isUpcomingBooking(booking, todayUtc) {
  if (!booking || booking.bookingStatus === 'Cancelled') {
    return false;
  }
  const travel = booking.travelDate ? new Date(booking.travelDate) : null;
  if (!travel || Number.isNaN(travel.getTime())) {
    return false;
  }
  const travelUtc = new Date(travel);
  travelUtc.setUTCHours(0, 0, 0, 0);
  return travelUtc >= todayUtc;
}

/**
 * GET /api/bookings
 * Returns upcoming/past booking history for the authenticated user
 * (or all bookings for admin when ?all=true).
 * Supports ?type=upcoming|past|all and ?status=Pending|Confirmed|Cancelled.
 */
export async function getMyBookings(req, res, next) {
  try {
    const rawType = req.query?.type ? String(req.query.type).trim().toLowerCase() : 'all';
    if (!ALLOWED_BOOKING_HISTORY_TYPES.has(rawType)) {
      throw new HttpError(400, 'type must be one of: upcoming, past, all');
    }

    const rawStatus = req.query?.status ? String(req.query.status).trim() : '';
    if (rawStatus && !ALLOWED_BOOKING_STATUSES.has(rawStatus)) {
      throw new HttpError(400, 'status must be one of: Pending, Confirmed, Cancelled');
    }

    const isAdminAll = req.user.role === 'admin' && req.query.all === 'true';
    const filter = isAdminAll ? {} : { user: req.user.userId };
    if (rawStatus) {
      filter.bookingStatus = rawStatus;
    }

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

    const dbBookings = (await query) || [];
    const matchingSeedBookings = Array.from(seedBookings.values()).filter((b) => {
      const ownerMatch = isAdminAll || String(b.user) === String(req.user.userId);
      const statusMatch = !rawStatus || b.bookingStatus === rawStatus;
      return ownerMatch && statusMatch;
    });

    const allBookings = [...matchingSeedBookings, ...dbBookings];
    const todayUtc = getUtcTodayStart();

    const upcomingBookings = allBookings.filter((b) => isUpcomingBooking(b, todayUtc));
    const pastBookings = allBookings.filter((b) => !isUpcomingBooking(b, todayUtc));

    const bookings =
      rawType === 'upcoming'
        ? upcomingBookings
        : rawType === 'past'
          ? pastBookings
          : allBookings;

    return res.json({
      count: bookings.length,
      type: rawType,
      bookings,
      upcomingBookings,
      pastBookings,
      summary: {
        total: allBookings.length,
        upcoming: upcomingBookings.length,
        past: pastBookings.length,
      },
    });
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
  } catch (error) {
    return next(error);
  }
}

/**
 * PATCH /api/bookings/:referenceOrId/cancel
 * Cancels a booking inside a transaction (with standalone & seed fallback).
 */
export async function cancelBooking(req, res, next) {
  try {
    const { referenceOrId } = req.params;
    const normalizedRef = String(referenceOrId).trim().toUpperCase();
    const reason = req.body?.reason
      ? String(req.body.reason).trim().slice(0, 500)
      : '';

    const seedBooking =
      seedBookings.get(normalizedRef) ||
      Array.from(seedBookings.values()).find((b) => String(b._id) === String(referenceOrId));

    if (seedBooking) {
      if (
        req.user.role !== 'admin' &&
        String(seedBooking.user) !== String(req.user.userId)
      ) {
        throw new HttpError(403, 'Not authorized to cancel this booking');
      }
      if (seedBooking.bookingStatus === 'Cancelled') {
        throw new HttpError(409, 'Booking is already cancelled');
      }

      seedBooking.bookingStatus = 'Cancelled';
      if (reason) {
        seedBooking.cancellationReason = reason;
      }
      if (seedBooking.paymentStatus === 'Paid') {
        const fee = Math.round(Number(seedBooking.totalAmount || 0) * 0.01);
        seedBooking.paymentStatus = 'Refund Requested';
        seedBooking.cancellationFee = fee;
        seedBooking.refundAmount = Math.max(0, Number(seedBooking.totalAmount || 0) - fee);
        seedBooking.refundRequestedAt = new Date();
      }

      const pkgId = seedBooking.package?._id;
      const dateStr = seedBooking.travelDate
        ? new Date(seedBooking.travelDate).toISOString().slice(0, 10)
        : '';
      if (pkgId && dateStr) {
        const seatKey = `${pkgId}:${dateStr}`;
        const reserved = seedReservedSeats.get(seatKey) || 0;
        seedReservedSeats.set(
          seatKey,
          Math.max(0, reserved - (Number(seedBooking.numTravelers) || 0))
        );
      }

      return res.json({
        message: 'Booking cancelled successfully',
        booking: seedBooking,
      });
    }

    const isObjectId = mongoose.Types.ObjectId.isValid(referenceOrId);
    const filter = isObjectId
      ? { _id: referenceOrId }
      : { bookingReference: normalizedRef };

    const executeCancel = async (session) => {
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
      if (reason) {
        booking.cancellationReason = reason;
      }
      if (booking.paymentStatus === 'Paid') {
        const fee = Math.round(Number(booking.totalAmount || 0) * 0.01);
        booking.paymentStatus = 'Refund Requested';
        booking.cancellationFee = fee;
        booking.refundAmount = Math.max(0, Number(booking.totalAmount || 0) - fee);
        booking.refundRequestedAt = new Date();
      }

      await (session ? booking.save({ session }) : booking.save());
      return booking?.toObject ? booking.toObject() : booking;
    };

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const booking = await executeCancel(session);
      await session.commitTransaction();

      return res.json({
        message: 'Booking cancelled successfully',
        booking,
      });
    } catch (txError) {
      await session.abortTransaction().catch(() => { });
      const isStandaloneTxError =
        txError?.code === 20 ||
        String(txError?.message || '').includes('replica set');
      if (isStandaloneTxError) {
        const booking = await executeCancel(null);
        return res.json({
          message: 'Booking cancelled successfully',
          booking,
        });
      }
      throw txError;
    } finally {
      await session.endSession();
    }
  } catch (error) {
    return next(error);
  }
}

/**
 * PATCH /api/bookings/:referenceOrId/pay
 * Marks a Confirmed booking as Paid inside a transaction.
 */
export async function payBooking(req, res, next) {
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
        throw new HttpError(403, 'Not authorized to pay for this booking');
      }

      if (booking.bookingStatus !== 'Confirmed') {
        throw new HttpError(
          409,
          'Booking must be confirmed by admin before payment'
        );
      }

      if (booking.paymentStatus === 'Paid') {
        throw new HttpError(409, 'Booking is already paid');
      }

      booking.paymentStatus = 'Paid';
      await booking.save({ session });
      await session.commitTransaction();

      return res.json({
        message: 'Payment completed successfully',
        booking: booking?.toObject ? booking.toObject() : booking,
      });
    } catch (txError) {
      await session.abortTransaction().catch(() => { });
      throw txError;
    } finally {
      await session.endSession();
    }
  } catch (error) {
    return next(error);
  }
}

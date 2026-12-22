import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Admin from '../models/Admin.js';
import Booking from '../models/Booking.js';
import Destination from '../models/Destination.js';
import Package from '../models/Package.js';
import Itinerary from '../models/Itinerary.js';
import CustomItinerary from '../models/CustomItinerary.js';
import Session from '../models/Session.js';

const BCRYPT_SALT_ROUNDS = 10;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

function assertObjectId(id, label = 'ID') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new HttpError(400, `Invalid ${label} format`);
  }
}

function sanitizeAccount(doc, fallbackRole = 'customer') {
  return {
    _id: doc._id,
    fullName: doc.fullName,
    email: doc.email,
    phone: doc.phone ?? '',
    role: doc.role || fallbackRole,
    collection: (doc.role || fallbackRole) === 'admin' ? 'admins' : 'users',
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

/**
 * GET /api/admin/overview
 */
export async function getAdminOverview(_req, res, next) {
  try {
    const [
      totalUsers,
      totalAdmins,
      totalBookings,
      pendingBookings,
      confirmedBookings,
      cancelledBookings,
      paidBookings,
      totalDestinations,
      totalPackages,
      totalItineraries,
      activeSessions,
      recentBookings,
      recentUsers,
      recentAdmins,
      revenueAgg,
    ] = await Promise.all([
      User.countDocuments(),
      Admin.countDocuments(),
      Booking.countDocuments(),
      Booking.countDocuments({ bookingStatus: 'Pending' }),
      Booking.countDocuments({ bookingStatus: 'Confirmed' }),
      Booking.countDocuments({ bookingStatus: 'Cancelled' }),
      Booking.countDocuments({ paymentStatus: 'Paid' }),
      Destination.countDocuments(),
      Package.countDocuments(),
      Itinerary.countDocuments(),
      Session.countDocuments({ isActive: true }),
      Booking.find()
        .populate('user', 'fullName email')
        .populate('package', 'title durationDays pricePerPerson')
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
      User.find().select('-passwordHash').sort({ createdAt: -1 }).limit(6).lean(),
      Admin.find().select('-passwordHash').sort({ createdAt: -1 }).limit(6).lean(),
      Booking.aggregate([
        { $match: { bookingStatus: { $ne: 'Cancelled' } } },
        { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } },
      ]),
    ]);

    const combinedRecentAccounts = [
      ...recentAdmins.map((a) => sanitizeAccount(a, 'admin')),
      ...recentUsers.map((u) => sanitizeAccount(u, 'customer')),
    ]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 6);

    res.json({
      stats: {
        totalUsers,
        totalAdmins,
        totalAccounts: totalUsers + totalAdmins,
        totalBookings,
        pendingBookings,
        confirmedBookings,
        cancelledBookings,
        paidBookings,
        totalDestinations,
        totalPackages,
        totalItineraries,
        activeSessions,
        totalRevenue: revenueAgg?.[0]?.totalRevenue ?? 0,
      },
      recentBookings,
      recentAccounts: combinedRecentAccounts,
    });
  } catch (error) {
    next(error);
  }
}

/* ==================== USERS & ADMINS ==================== */

export async function listAccounts(_req, res, next) {
  try {
    const [users, admins] = await Promise.all([
      User.find().select('-passwordHash').sort({ createdAt: -1 }).lean(),
      Admin.find().select('-passwordHash').sort({ createdAt: -1 }).lean(),
    ]);

    const accounts = [
      ...admins.map((a) => sanitizeAccount(a, 'admin')),
      ...users.map((u) => sanitizeAccount(u, 'customer')),
    ].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    res.json({ accounts, totalUsers: users.length, totalAdmins: admins.length });
  } catch (error) {
    next(error);
  }
}

export async function createAccount(req, res, next) {
  try {
    const body = req.body ?? {};
    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const role = body.role === 'admin' ? 'admin' : 'customer';

    if (fullName.length < 2 || fullName.length > 100) {
      throw new HttpError(400, 'fullName must be between 2 and 100 characters');
    }
    if (!EMAIL_REGEX.test(email)) {
      throw new HttpError(400, 'Valid email is required');
    }
    if (password.length < 6) {
      throw new HttpError(400, 'password must be at least 6 characters');
    }

    const [existingUser, existingAdmin] = await Promise.all([
      User.findOne({ email }).lean(),
      Admin.findOne({ email }).lean(),
    ]);
    if (existingUser || existingAdmin) {
      throw new HttpError(409, 'An account with this email already exists');
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
    const Model = role === 'admin' ? Admin : User;
    const created = await Model.create({
      fullName,
      email,
      passwordHash,
      ...(phone ? { phone } : {}),
      role,
    });

    res.status(201).json({
      message: `${role === 'admin' ? 'Admin' : 'User'} created successfully`,
      account: sanitizeAccount(created.toObject(), role),
    });
  } catch (error) {
    next(error);
  }
}

export async function updateAccount(req, res, next) {
  try {
    const { id } = req.params;
    assertObjectId(id, 'accountId');

    const [userDoc, adminDoc] = await Promise.all([
      User.findById(id),
      Admin.findById(id),
    ]);
    const existing = adminDoc || userDoc;
    if (!existing) {
      throw new HttpError(404, 'Account not found');
    }

    const currentRole = adminDoc ? 'admin' : 'customer';
    const body = req.body ?? {};
    const nextRole =
      body.role === 'admin' || body.role === 'customer' ? body.role : currentRole;

    const fullName =
      body.fullName !== undefined ? String(body.fullName).trim() : existing.fullName;
    const email =
      body.email !== undefined
        ? String(body.email).trim().toLowerCase()
        : existing.email;
    const phone =
      body.phone !== undefined ? String(body.phone).trim() : existing.phone;

    if (fullName.length < 2 || fullName.length > 100) {
      throw new HttpError(400, 'fullName must be between 2 and 100 characters');
    }
    if (!EMAIL_REGEX.test(email)) {
      throw new HttpError(400, 'Valid email is required');
    }

    if (email !== existing.email) {
      const [dupUser, dupAdmin] = await Promise.all([
        User.findOne({ email, _id: { $ne: id } }).lean(),
        Admin.findOne({ email, _id: { $ne: id } }).lean(),
      ]);
      if (dupUser || dupAdmin) {
        throw new HttpError(409, 'Email is already in use by another account');
      }
    }

    let passwordHash = existing.passwordHash;
    if (body.password && String(body.password).length > 0) {
      if (String(body.password).length < 6) {
        throw new HttpError(400, 'password must be at least 6 characters');
      }
      passwordHash = await bcrypt.hash(String(body.password), BCRYPT_SALT_ROUNDS);
    }

    // If role changed between customer and admin, move document between collections
    if (nextRole !== currentRole) {
      const TargetModel = nextRole === 'admin' ? Admin : User;
      const SourceModel = currentRole === 'admin' ? Admin : User;

      const moved = await TargetModel.create({
        _id: existing._id,
        fullName,
        email,
        passwordHash,
        phone,
        role: nextRole,
      });
      await SourceModel.deleteOne({ _id: existing._id });

      return res.json({
        message: 'Account updated and moved to target collection',
        account: sanitizeAccount(moved.toObject(), nextRole),
      });
    }

    existing.fullName = fullName;
    existing.email = email;
    existing.phone = phone;
    existing.passwordHash = passwordHash;
    await existing.save();

    return res.json({
      message: 'Account updated successfully',
      account: sanitizeAccount(existing.toObject(), currentRole),
    });
  } catch (error) {
    return next(error);
  }
}

export async function deleteAccount(req, res, next) {
  try {
    const { id } = req.params;
    assertObjectId(id, 'accountId');

    if (String(req.user.userId) === String(id)) {
      throw new HttpError(400, 'You cannot delete your own active admin account');
    }

    const [deletedUser, deletedAdmin] = await Promise.all([
      User.findByIdAndDelete(id).lean(),
      Admin.findByIdAndDelete(id).lean(),
    ]);

    if (!deletedUser && !deletedAdmin) {
      throw new HttpError(404, 'Account not found');
    }

    res.json({ message: 'Account deleted successfully' });
  } catch (error) {
    next(error);
  }
}

/* ==================== BOOKINGS ==================== */

export async function listAllBookings(_req, res, next) {
  try {
    const bookings = await Booking.find()
      .populate('user', 'fullName email phone')
      .populate('package', 'title durationDays pricePerPerson')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ bookings });
  } catch (error) {
    next(error);
  }
}

export async function updateBookingAdmin(req, res, next) {
  try {
    const { id } = req.params;
    assertObjectId(id, 'bookingId');

    const booking = await Booking.findById(id);
    if (!booking) {
      throw new HttpError(404, 'Booking not found');
    }

    const body = req.body ?? {};
    if (body.bookingStatus !== undefined) {
      if (!['Pending', 'Confirmed', 'Cancelled'].includes(body.bookingStatus)) {
        throw new HttpError(400, 'Invalid bookingStatus');
      }
      booking.bookingStatus = body.bookingStatus;
    }
    if (body.paymentStatus !== undefined) {
      if (!['Unpaid', 'Paid', 'Refund Requested', 'Refunded'].includes(body.paymentStatus)) {
        throw new HttpError(400, 'Invalid paymentStatus');
      }
      booking.paymentStatus = body.paymentStatus;
      if (body.paymentStatus === 'Refunded') {
        const total = Number(booking.totalAmount || 0);
        if (!booking.refundAmount) {
          const fee = Math.round(total * 0.01);
          booking.cancellationFee = fee;
          booking.refundAmount = Math.max(0, total - fee);
        }
        booking.refundedAt = new Date();
      }
    }
    if (body.hotelTier !== undefined) {
      if (!['Standard', 'Deluxe', 'Luxury'].includes(body.hotelTier)) {
        throw new HttpError(400, 'Invalid hotelTier');
      }
      booking.hotelTier = body.hotelTier;
    }
    if (body.cabAddon !== undefined) {
      booking.cabAddon = Boolean(body.cabAddon);
    }
    if (body.travelDate !== undefined) {
      const parsed = new Date(body.travelDate);
      if (Number.isNaN(parsed.getTime())) {
        throw new HttpError(400, 'Invalid travelDate');
      }
      booking.travelDate = parsed;
    }
    if (body.totalAmount !== undefined) {
      const amt = Number(body.totalAmount);
      if (!Number.isFinite(amt) || amt < 0) {
        throw new HttpError(400, 'totalAmount must be >= 0');
      }
      booking.totalAmount = amt;
    }
    if (body.specialRequests !== undefined) {
      booking.specialRequests = String(body.specialRequests).trim().slice(0, 500);
    }

    await booking.save();
    const populated = await Booking.findById(booking._id)
      .populate('user', 'fullName email phone')
      .populate('package', 'title durationDays pricePerPerson')
      .lean();

    res.json({ message: 'Booking updated successfully', booking: populated });
  } catch (error) {
    next(error);
  }
}

export async function deleteBookingAdmin(req, res, next) {
  try {
    const { id } = req.params;
    assertObjectId(id, 'bookingId');

    const deleted = await Booking.findByIdAndDelete(id).lean();
    if (!deleted) {
      throw new HttpError(404, 'Booking not found');
    }
    res.json({ message: 'Booking deleted successfully' });
  } catch (error) {
    next(error);
  }
}

/* ==================== DESTINATIONS ==================== */

export async function listAllDestinations(_req, res, next) {
  try {
    const destinations = await Destination.find().sort({ createdAt: -1 }).lean();
    res.json({ destinations });
  } catch (error) {
    next(error);
  }
}

export async function createDestinationAdmin(req, res, next) {
  try {
    const body = req.body ?? {};
    const created = await Destination.create({
      name: String(body.name || '').trim(),
      city: String(body.city || '').trim(),
      country: String(body.country || '').trim(),
      category: body.category || 'City',
      description: body.description ? String(body.description).trim() : '',
      bestTimeToVisit: body.bestTimeToVisit ? String(body.bestTimeToVisit).trim() : '',
      imageUrl: body.imageUrl ? String(body.imageUrl).trim() : '',
    });
    res.status(201).json({ message: 'Destination created', destination: created });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return next(new HttpError(400, error.message));
    }
    return next(error);
  }
}

export async function updateDestinationAdmin(req, res, next) {
  try {
    const { id } = req.params;
    assertObjectId(id, 'destinationId');

    const updated = await Destination.findByIdAndUpdate(
      id,
      { $set: req.body },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      throw new HttpError(404, 'Destination not found');
    }
    res.json({ message: 'Destination updated', destination: updated });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return next(new HttpError(400, error.message));
    }
    return next(error);
  }
}

export async function deleteDestinationAdmin(req, res, next) {
  try {
    const { id } = req.params;
    assertObjectId(id, 'destinationId');

    const deleted = await Destination.findByIdAndDelete(id).lean();
    if (!deleted) {
      throw new HttpError(404, 'Destination not found');
    }
    res.json({ message: 'Destination deleted' });
  } catch (error) {
    next(error);
  }
}

/* ==================== PACKAGES ==================== */

export async function listAllPackages(_req, res, next) {
  try {
    const packages = await Package.find()
      .populate('destination', 'name city country category')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ packages });
  } catch (error) {
    next(error);
  }
}

export async function createPackageAdmin(req, res, next) {
  try {
    const body = req.body ?? {};
    assertObjectId(body.destination, 'destination');
    const created = await Package.create({
      destination: body.destination,
      title: String(body.title || '').trim(),
      description: body.description ? String(body.description).trim() : '',
      durationDays: Number(body.durationDays),
      pricePerPerson: Number(body.pricePerPerson),
      maxGroupSize: body.maxGroupSize !== undefined ? Number(body.maxGroupSize) : 20,
      isAvailable: body.isAvailable !== undefined ? Boolean(body.isAvailable) : true,
    });
    const populated = await Package.findById(created._id)
      .populate('destination', 'name city country category')
      .lean();
    res.status(201).json({ message: 'Package created', package: populated });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return next(new HttpError(400, error.message));
    }
    return next(error);
  }
}

export async function updatePackageAdmin(req, res, next) {
  try {
    const { id } = req.params;
    assertObjectId(id, 'packageId');

    const updated = await Package.findByIdAndUpdate(
      id,
      { $set: req.body },
      { new: true, runValidators: true }
    )
      .populate('destination', 'name city country category')
      .lean();

    if (!updated) {
      throw new HttpError(404, 'Package not found');
    }
    res.json({ message: 'Package updated', package: updated });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return next(new HttpError(400, error.message));
    }
    return next(error);
  }
}

export async function deletePackageAdmin(req, res, next) {
  try {
    const { id } = req.params;
    assertObjectId(id, 'packageId');

    const deleted = await Package.findByIdAndDelete(id).lean();
    if (!deleted) {
      throw new HttpError(404, 'Package not found');
    }
    res.json({ message: 'Package deleted' });
  } catch (error) {
    next(error);
  }
}

/* ==================== ITINERARIES & SESSIONS ==================== */

export async function listAllItineraries(_req, res, next) {
  try {
    const [itineraries, customItineraries] = await Promise.all([
      Itinerary.find()
        .populate('package', 'title durationDays')
        .sort({ package: 1, dayNumber: 1 })
        .lean(),
      CustomItinerary.find()
        .populate('package', 'title durationDays')
        .sort({ createdAt: -1 })
        .lean(),
    ]);
    res.json({ itineraries, customItineraries });
  } catch (error) {
    next(error);
  }
}

export async function updateItineraryAdmin(req, res, next) {
  try {
    const { id } = req.params;
    assertObjectId(id, 'itineraryId');

    const updated = await Itinerary.findByIdAndUpdate(
      id,
      { $set: req.body },
      { new: true, runValidators: true }
    )
      .populate('package', 'title durationDays')
      .lean();

    if (!updated) {
      throw new HttpError(404, 'Itinerary item not found');
    }
    res.json({ message: 'Itinerary updated', itinerary: updated });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return next(new HttpError(400, error.message));
    }
    return next(error);
  }
}

export async function deleteItineraryAdmin(req, res, next) {
  try {
    const { id } = req.params;
    assertObjectId(id, 'itineraryId');

    const deleted = await Itinerary.findByIdAndDelete(id).lean();
    if (!deleted) {
      throw new HttpError(404, 'Itinerary item not found');
    }
    res.json({ message: 'Itinerary deleted' });
  } catch (error) {
    next(error);
  }
}

export async function listAllSessions(_req, res, next) {
  try {
    const sessions = await Session.find().sort({ loginAt: -1 }).limit(100).lean();
    const missingIds = [
      ...new Set(
        sessions
          .filter((s) => (!s.email || !s.fullName) && s.userId)
          .map((s) => String(s.userId))
          .filter((id) => mongoose.Types.ObjectId.isValid(id))
      ),
    ];

    let accountMap = new Map();
    if (missingIds.length > 0) {
      const [users, admins] = await Promise.all([
        User.find({ _id: { $in: missingIds } }, 'fullName email role').lean(),
        Admin.find({ _id: { $in: missingIds } }, 'fullName email role').lean(),
      ]);
      for (const acc of [...users, ...admins]) {
        accountMap.set(String(acc._id), acc);
      }
    }

    const enriched = sessions.map((s) => {
      const fallback = accountMap.get(String(s.userId));
      return {
        ...s,
        fullName: s.fullName || fallback?.fullName || 'Unknown',
        email: s.email || fallback?.email || '-',
        role: s.role || fallback?.role || 'customer',
      };
    });

    res.json({ sessions: enriched });
  } catch (error) {
    next(error);
  }
}

export async function deleteSessionAdmin(req, res, next) {
  try {
    const { id } = req.params;
    assertObjectId(id, 'sessionId');

    const deleted = await Session.findByIdAndDelete(id).lean();
    if (!deleted) {
      throw new HttpError(404, 'Session not found');
    }
    res.json({ message: 'Session removed' });
  } catch (error) {
    next(error);
  }
}

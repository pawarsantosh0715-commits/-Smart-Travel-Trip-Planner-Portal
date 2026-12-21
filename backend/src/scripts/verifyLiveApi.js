import 'dotenv/config';
import http from 'node:http';
import mongoose from 'mongoose';
import app from '../app.js';
import { connectDB } from '../config/db.js';
import { User, Admin, Booking, CustomItinerary } from '../models/index.js';
import Session from '../models/Session.js';

async function requestJson(baseUrl, method, path, { token, body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  return { status: res.status, data };
}

async function runVerification() {
  await connectDB();

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  const testEmail = `verify.day10.${Date.now()}@smarttravel.test`;
  const adminEmail = `verify.admin.day10.${Date.now()}@smarttravel.test`;
  let userId = null;
  let adminId = null;
  let itineraryId = null;
  let bookingReference = null;

  try {
    const results = [];

    // 1. Health check
    const health = await requestJson(baseUrl, 'GET', '/api/health');
    results.push({ step: 'GET /api/health', status: health.status, db: health.data?.database });
    if (health.status !== 200 || health.data?.database !== 'connected') {
      throw new Error(`Health check failed: ${JSON.stringify(health)}`);
    }

    // 2. Register user (write to users + sessions)
    const reg = await requestJson(baseUrl, 'POST', '/api/auth/register', {
      body: {
        fullName: 'Day 10 Live Verifier',
        email: testEmail,
        password: 'Travel@2026!',
        phone: '+919876543210',
      },
    });
    results.push({ step: 'POST /api/auth/register', status: reg.status });
    if (reg.status !== 201 || !reg.data?.token) {
      throw new Error(`Register failed: ${JSON.stringify(reg)}`);
    }
    let token = reg.data.token;
    userId = reg.data.user?.id || reg.data.user?._id;

    // 3. Login (write to sessions)
    const login = await requestJson(baseUrl, 'POST', '/api/auth/login', {
      body: { email: testEmail, password: 'Travel@2026!' },
    });
    results.push({ step: 'POST /api/auth/login', status: login.status });
    if (login.status !== 200 || !login.data?.token) {
      throw new Error(`Login failed: ${JSON.stringify(login)}`);
    }
    token = login.data.token;

    // 4. Fetch trips
    const trips = await requestJson(baseUrl, 'GET', '/api/trips?limit=5');
    const tripList = trips.data?.trips || trips.data?.data || [];
    results.push({ step: 'GET /api/trips', status: trips.status, count: tripList.length });
    if (trips.status !== 200 || tripList.length === 0) {
      throw new Error(`Trips fetch failed: ${JSON.stringify(trips)}`);
    }
    const packageId = tripList[0]._id || tripList[0].id;

    // 5. Calculate pricing
    const pricing = await requestJson(baseUrl, 'POST', '/api/pricing/calculate', {
      body: {
        packageId,
        numTravelers: 2,
        hotelTier: 'Deluxe',
        cabAddon: true,
        travelDate: '2027-02-15',
      },
    });
    results.push({
      step: 'POST /api/pricing/calculate',
      status: pricing.status,
      grandTotal: pricing.data?.pricing?.grandTotal,
    });
    if (pricing.status !== 200 || !pricing.data?.pricing?.grandTotal) {
      throw new Error(`Pricing failed: ${JSON.stringify(pricing)}`);
    }

    // 6. Create custom itinerary (write to customitineraries)
    const itin = await requestJson(baseUrl, 'POST', '/api/itineraries', {
      body: {
        packageId,
        title: 'Day 10 Live Verification Plan',
        travelers: 2,
        hotelTier: 'Deluxe',
        cabAddon: true,
        days: [
          {
            dayNumber: 1,
            activityTitle: 'Arrival & Coastal Sunset',
            mealIncluded: 'Dinner',
            stayLocation: 'Beach Resort',
            estimatedCost: 1500,
          },
          {
            dayNumber: 2,
            activityTitle: 'Heritage Walk & Cruise',
            mealIncluded: 'Breakfast',
            stayLocation: 'Beach Resort',
            estimatedCost: 2000,
          },
        ],
      },
    });
    itineraryId = itin.data?.itinerary?._id || itin.data?._id;
    results.push({ step: 'POST /api/itineraries', status: itin.status, itineraryId });
    if (itin.status !== 201 || !itineraryId) {
      throw new Error(`Itinerary creation failed: ${JSON.stringify(itin)}`);
    }

    // 7. Create booking (write to bookings)
    const booking = await requestJson(baseUrl, 'POST', '/api/bookings', {
      token,
      body: {
        packageId,
        travelDate: '2027-02-15',
        numTravelers: 2,
        hotelTier: 'Deluxe',
        cabAddon: true,
        travelers: [
          { fullName: 'Traveler One', age: 29, gender: 'Prefer not to say', email: testEmail },
          { fullName: 'Traveler Two', age: 27, gender: 'Prefer not to say' },
        ],
      },
    });
    bookingReference = booking.data?.booking?.bookingReference || booking.data?.bookingReference;
    const bookingId = booking.data?.booking?._id || booking.data?._id;
    results.push({ step: 'POST /api/bookings', status: booking.status, bookingReference });
    if (booking.status !== 201 || !bookingReference || !bookingId) {
      throw new Error(`Booking creation failed: ${JSON.stringify(booking)}`);
    }

    // 7b. Register temporary admin and confirm booking (write to admins + update bookings)
    const adminReg = await requestJson(baseUrl, 'POST', '/api/auth/register', {
      body: {
        fullName: 'Day 10 Admin Verifier',
        email: adminEmail,
        password: 'Travel@2026!',
        role: 'admin',
      },
    });
    if (adminReg.status !== 201 || !adminReg.data?.token) {
      throw new Error(`Admin register failed: ${JSON.stringify(adminReg)}`);
    }
    adminId = adminReg.data.user?.id || adminReg.data.user?._id;

    const confirm = await requestJson(baseUrl, 'PATCH', `/api/admin/bookings/${bookingId}`, {
      token: adminReg.data.token,
      body: { bookingStatus: 'Confirmed' },
    });
    results.push({
      step: 'PATCH /api/admin/bookings/:id',
      status: confirm.status,
      bookingStatus: confirm.data?.booking?.bookingStatus,
    });
    if (confirm.status !== 200 || confirm.data?.booking?.bookingStatus !== 'Confirmed') {
      throw new Error(`Admin confirm failed: ${JSON.stringify(confirm)}`);
    }

    // 8. Pay booking (update bookings)
    const pay = await requestJson(baseUrl, 'PATCH', `/api/bookings/${bookingReference}/pay`, {
      token,
      body: { paymentMethod: 'UPI' },
    });
    results.push({
      step: 'PATCH /api/bookings/:ref/pay',
      status: pay.status,
      paymentStatus: pay.data?.booking?.paymentStatus,
    });
    if (pay.status !== 200 || pay.data?.booking?.paymentStatus !== 'Paid') {
      throw new Error(`Payment failed: ${JSON.stringify(pay)}`);
    }

    // 9. Cancel booking (update bookings)
    const cancel = await requestJson(baseUrl, 'PATCH', `/api/bookings/${bookingReference}/cancel`, {
      token,
    });
    results.push({
      step: 'PATCH /api/bookings/:ref/cancel',
      status: cancel.status,
      bookingStatus: cancel.data?.booking?.bookingStatus,
    });
    if (cancel.status !== 200 || cancel.data?.booking?.bookingStatus !== 'Cancelled') {
      throw new Error(`Cancel failed: ${JSON.stringify(cancel)}`);
    }

    // 10. Delete custom itinerary
    const delItin = await requestJson(baseUrl, 'DELETE', `/api/itineraries/${itineraryId}`);
    results.push({ step: 'DELETE /api/itineraries/:id', status: delItin.status });
    if (delItin.status !== 200) {
      throw new Error(`Itinerary delete failed: ${JSON.stringify(delItin)}`);
    }
    itineraryId = null;

    console.log(JSON.stringify({ verifiedAt: new Date().toISOString(), results }, null, 2));
  } finally {
    // Clean up temporary verification test documents so live DB stays clean
    if (bookingReference) await Booking.deleteOne({ bookingReference }).catch(() => {});
    if (itineraryId) await CustomItinerary.deleteOne({ _id: itineraryId }).catch(() => {});
    if (userId) {
      await Session.deleteMany({ userId }).catch(() => {});
      await User.deleteOne({ _id: userId }).catch(() => {});
    }
    if (adminId) {
      await Session.deleteMany({ userId: adminId }).catch(() => {});
      await Admin.deleteOne({ _id: adminId }).catch(() => {});
    }
    await new Promise((resolve) => server.close(resolve));
    await mongoose.disconnect();
  }
}

runVerification().catch((err) => {
  console.error('Live API verification failed:', err);
  process.exit(1);
});

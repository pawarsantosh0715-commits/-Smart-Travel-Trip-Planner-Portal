# Internship Logbook (Day 1 – Day 10)

**Project:** Smart Travel & Trip Planner Portal  
**Stack:** React + Tailwind CSS + React Router (`frontend/`) · Node.js + Express + Mongoose / MongoDB Atlas (`backend/`)

---

## Day 1 — Repo Setup & Routing Architecture
**Date:** 2026-12-14  
- Initialized the Git repository and structured the monorepo into `frontend/` and `backend/`.
- Configured the React frontend with Tailwind CSS and `react-router-dom` client-side routing.
- Set up the Express backend (`backend/src/app.js`, `backend/src/index.js`) with CORS and the `/api/health` health-check endpoint.
- Authored the initial relational database design in `backend/schema.sql` (`users`, `destinations`, `packages`, `itineraries`, `bookings`).

## Day 2 — MongoDB Connection & Catalog Search APIs
**Date:** 2026-12-15  
- Implemented `backend/src/config/db.js` with `MONGO_URI` support and a Windows/ISP DNS SRV resolver fallback (`8.8.8.8`, `1.1.1.1`) for `mongodb+srv://`.
- Created core Mongoose schemas (`User`, `Destination`, `Package`, `Itinerary`) and initial catalog seeding (`backend/src/scripts/seed.js`).
- Built `/api/destinations` and `/api/trips` endpoints with keyword search, budget/duration/category filtering, popularity sorting, and pagination.
- Implemented `Home`, `Destinations`, and `Packages` pages in `frontend/src/`.

## Day 3 — Custom Itinerary Builder & Itemized Breakdown
**Date:** 2026-12-16  
- Added `CustomItinerary` Mongoose model (`backend/src/models/CustomItinerary.js`).
- Implemented `itineraryController.js` and `itineraryRoutes.js` (`POST /api/itineraries`, `GET /api/itineraries`, `GET /api/itineraries/package/:packageId`, `GET/PUT/DELETE /api/itineraries/:id`) with day-number sorting and itemized cost calculation.
- Added unit tests in `backend/tests/itineraryRoutes.test.js` and built `ItineraryBuilder.js` and `TourPackages.js` in `frontend/src/`.

## Day 4 — Dynamic Pricing Engine & Seat Availability
**Date:** 2026-12-17  
- Implemented `pricingController.js` and `pricingRoutes.js` (`GET/POST /api/pricing/calculate`, `GET /api/pricing/availability/:packageId`).
- Added server-side pricing rules: hotel tiers (`Standard`, `Deluxe`, `Luxury`), optional cab add-on, group discounts (10% for 4+ travelers, 15% for 7+ travelers), 5% GST, and date-based seat capacity validation.
- Added `backend/tests/pricingRoutes.test.js` and connected the pricing calculator to `Planner.js` and `Navbar.js`.

## Day 5 — Authentication, Password Security & RBAC
**Date:** 2026-12-17 – 2026-12-18  
- Implemented `authController.js`, `authRoutes.js`, and `authMiddleware.js` with `bcryptjs` password hashing, JWT Bearer token issuance/verification, and `requireRole` RBAC middleware.
- Added `Session` model (`backend/src/models/Session.js`) to track active login sessions, IP addresses, and revocation (`/api/auth/sessions`, `/api/auth/logout`).
- Added `backend/tests/authRoutes.test.js` and built `Login.js`, `Register.js`, and `Settings.js` in `frontend/src/`.

## Day 6 — Atomic Tour Booking Transactions & Checkout
**Date:** 2026-12-18  
- Extended `Booking` model (`backend/src/models/Booking.js`) with unique `ST-YYYYMMDD-XXXXXX` booking reference IDs, traveler details, pricing breakdown, and booking/payment status enums.
- Implemented `bookingController.js` and `bookingRoutes.js` (`POST /api/bookings`, `GET /api/bookings/:referenceOrId`, `PATCH /api/bookings/:referenceOrId/pay`, `PATCH /api/bookings/:referenceOrId/cancel`) using Mongoose transactions for atomic seat checks.
- Built `BookingCheckout.js` and `frontend/src/api/bookingsApi.js`, and added `backend/tests/bookingRoutes.test.js`.

## Day 7 — Booking History, Admin Separation & Session Backfill
**Date:** 2026-12-18  
- Added upcoming/past booking history filtering (`GET /api/bookings?type=upcoming|past`) and standalone MongoDB fallback for non-replica-set environments.
- Separated admin accounts into `Admin` model (`backend/src/models/Admin.js`) with migration script `backend/src/scripts/migrateAdmins.js`.
- Added `backend/src/scripts/backfillSessions.js` to populate `fullName`, `email`, and `role` on existing session documents and updated `Dashboard.js`.

## Day 8 — Admin Panel & Analytics Dashboard
**Date:** 2026-12-18  
- Implemented `adminController.js` and `adminRoutes.js` protected by `authenticateToken` + `requireRole('admin')`.
- Added `/api/admin/overview` and `/api/admin/stats` (revenue and booking metrics) plus full CRUD endpoints for users/admins, bookings, destinations, packages, itineraries, and sessions.
- Added `backend/tests/adminRoutes.test.js` and built `AdminDashboard.js` and `frontend/src/api/adminApi.js`.

## Day 9 — UI Polish, Destination Details & Query Indexing
**Date:** 2026-12-18 – 2026-12-21  
- Refined `Destinations.js`, `DestinationDetails.js`, `PackageDetails.js`, and `AdminDashboard.js` layouts and responsive styles.
- Added query-performance indexes to `backend/schema.sql` and Mongoose schemas (`Destination`, `Package`, `Booking`) for name/country, category, budget/price, destination+price, package+travelDate, and `createdAt`.
- Refactored `backend/src/scripts/seed.js` to build seed items dynamically from `backend/src/data/destinationsData.js`.

## Day 10 — Live DB Migration, Backup & Postman API Verification
**Date:** 2026-12-21  
- Created `backend/src/scripts/backupDb.js` (`npm run db:backup`) to export all live MongoDB Atlas collections, document counts, and index definitions into timestamped JSON snapshots under `backend/backups/` (excluded from Git via `.gitignore`).
- Created `backend/src/scripts/migrateLive.js` (`npm run db:migrate` / `npm run db:migrate:seed`) to ensure all 8 Mongoose collections exist, sync schema indexes onto the live MongoDB Atlas cluster (`smart_travel_portal`), and upsert the catalog without overwriting existing bookings.
- Executed live pre-migration backup (`8` collections, `63` documents) and migrated schema indexes + catalog (`16` destinations, `25` packages, `128` itineraries, `69` bookings) to MongoDB Atlas.
- Created Postman Collection v2.1 (`backend/postman/Smart_Travel_Portal_Day10.postman_collection.json`) and Environment (`backend/postman/Smart_Travel_Live.postman_environment.json`) plus `backend/src/scripts/verifyLiveApi.js` (`npm run api:verify`) to verify live API reads and writes (`register`, `login`, `trips`, `pricing`, `itineraries`, `bookings`, admin confirm, `pay`, `cancel`, and cleanup).

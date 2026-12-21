# Smart Travel & Trip Planner Portal

Project 1 of the 60-Day Full-Stack Web Internship Curriculum.

## Project Structure

```text
-Smart-Travel-Trip-Planner-Portal/
├── frontend/        # React (Create React App) + React Router + Lucide/Bootstrap UI
│   └── vercel.json  # SPA rewrite config for Vercel deployment
├── backend/         # Node.js + Express + Mongoose (MongoDB Atlas) REST API
├── render.yaml      # Render deployment blueprint for backend service
├── .gitignore
└── README.md
```

## Day 1–10 Logbook

| Day | Milestone | Key Deliverables |
| --- | --- | --- |
| **Day 1** | Repo Setup & Routing Architecture | Initialized `frontend/` & `backend/`, React Router navigation, Express server with `/api/health` and CORS. |
| **Day 2** | Destination Search & Filter Integration | Mounted `/api/destinations` (`q`, `budget`, `duration`, `season`, `category`, `sort`), created `destinationsApi.js`, and connected Home search bar & catalog filters. |
| **Day 3** | Interactive Trip Itinerary Builder | Built dynamic day-by-day planner (`ItineraryBuilder.js`, `itinerariesApi.js`) with sightseeing presets, day reordering, live duration/cost breakdown, and `/api/itineraries` persistence. |
| **Day 4** | Hotel & Transport Add-On Logic | Added interactive `Standard` / `Deluxe` / `Luxury` hotel tier upgrade cards, Private Sightseeing Cab add-on toggle, instant price recalculation, and `/api/pricing` calculations. |
| **Day 5** | User Authentication & Protected Routes | Built `bcryptjs` + JWT auth API (`/api/auth/*`, `Admin` & `User` collections, `Session` tracking), `AuthContext` with persistent token storage, `ProtectedRoute` guards, and `/login`, `/register`, `/dashboard`, `/admin/*`, `/settings`. |
| **Day 6** | Tour Booking Checkout Integration | Built atomic booking API (`POST /api/bookings`, unique `ST-YYYYMMDD-XXXXXX` Booking Reference IDs, seat reservation, standalone MongoDB fallback) and `BookingCheckout.js` with live pricing & receipt view. |
| **Day 7** | User "My Trips" & Cancellation Flow | Upgraded `/dashboard` with `All Trips`, `Upcoming`, and `Past & Cancelled` tabs, status/payment badges, and one-click `Cancel Trip` (`PATCH /api/bookings/:referenceOrId/cancel`). |
| **Day 8** | Admin Package & Booking Manager | Fixed `/admin/*` sub-routing, added booking status filter + Approve/Edit/Cancel/Delete controls, package search & CRUD in `AdminDashboard.js`, and hardened `listAllSessions`. |
| **Day 9** | End-to-End Flow & API Error QA | Added `backend/tests/e2eFlow.test.js` covering Search → Customize Itinerary → Book → Admin Approve → Cancel plus 400/401/403/404/409 error alerts, and audited all frontend API clients (**39/39** tests passing). |
| **Day 10** | Live Deployment & Verification | Added `render.yaml`, `frontend/vercel.json`, and `frontend/.env.example`, enabled comma-separated `CLIENT_URL` CORS origins, verified live booking write/read on MongoDB Atlas, and updated this Day 1–10 logbook. |

## Local Setup

### 1. Backend (`backend/`)
```bash
cd backend
cp .env.example .env
npm install
npm run seed   # optional: seed destinations, packages, itineraries
npm run dev
```
Runs by default on `http://localhost:5000`.

### 2. Frontend (`frontend/`)
```bash
cd frontend
cp .env.example .env
npm install
npm start
```
Runs by default on `http://localhost:3000`.

## Production Deployment

### 1. Database — MongoDB Atlas
- Cluster: `smart_travel_portal`
- Under **Security → Network Access**, allow `0.0.0.0/0` so cloud hosts and remote machines can connect.

### 2. Backend — Render (`render.yaml`)
1. Connect this GitHub repository in Render and select **New → Blueprint** (or Web Service with Root Directory `backend`).
2. Set environment variables:
   - `MONGO_URI`: your MongoDB Atlas connection string
   - `CLIENT_URL`: your deployed frontend URL (supports comma-separated origins, e.g. `https://your-app.vercel.app`)
   - `JWT_SECRET`: auto-generated or strong random secret
   - `JWT_EXPIRES_IN`: `7d`
3. Verify health check: `GET https://<your-backend>.onrender.com/api/health` → `{ "status": "ok" }`.

### 3. Frontend — Vercel (`frontend/vercel.json`)
1. Import this repository in Vercel with Root Directory `frontend` (Create React App preset).
2. Set environment variable:
   - `REACT_APP_API_URL`: `https://<your-backend>.onrender.com`
3. Deploy — `frontend/vercel.json` handles SPA routing for `/dashboard`, `/admin/*`, `/booking`, `/settings`, and `/itinerary-builder`.

## Verification Commands
```bash
# Backend tests (39/39 across 8 suites)
cd backend && npm test

# Frontend production build
cd frontend && npm run build
```

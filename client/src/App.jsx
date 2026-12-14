import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import RoutePreviewCard from './components/RoutePreviewCard.jsx';
import HomePage from './pages/HomePage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

const UPCOMING_ROUTES = [
  {
    path: 'planner',
    day: 'Days 3–4 Target',
    title: 'Interactive Trip Itinerary Builder',
    description:
      'Build a dynamic day-by-day trip planner for sightseeing activities, hotel tier upgrades (Standard, Deluxe, Luxury), and cab add-ons with instant price calculation.',
    nextTo: '/checkout',
    nextLabel: 'Preview Checkout Route',
  },
  {
    path: 'planner/:packageId',
    day: 'Days 3–4 Target',
    title: 'Package Itinerary & Add-Ons',
    description:
      'Customize sightseeing activities, hotel tiers, and cab add-ons for the selected travel package.',
    nextTo: '/checkout',
    nextLabel: 'Proceed to Checkout Route',
  },
  {
    path: 'checkout',
    day: 'Day 6 Target',
    title: 'Tour Booking Checkout',
    description:
      'Collect traveler details, confirm the itinerary summary, and submit bookings to the atomic booking API to display a unique Booking Reference ID.',
    nextTo: '/my-trips',
    nextLabel: 'Preview My Trips Route',
  },
  {
    path: 'my-trips',
    day: 'Day 7 Target (Protected)',
    title: 'My Trips & Cancellation Dashboard',
    description:
      'Displays upcoming and past trips with status badges and one-click trip cancellation requests.',
    nextTo: '/',
    nextLabel: 'Back to Explore',
  },
  {
    path: 'admin',
    day: 'Day 8 Target (Admin Protected)',
    title: 'Admin Package & Booking Manager',
    description:
      'Create or edit tour packages and approve or manage customer tour bookings.',
    nextTo: '/',
    nextLabel: 'Back to Explore',
  },
  {
    path: 'login',
    day: 'Day 5 Target',
    title: 'User Login',
    description:
      'Authenticate travelers and admins with persistent auth token storage and protected route guards.',
    nextTo: '/signup',
    nextLabel: 'Go to Sign Up',
  },
  {
    path: 'signup',
    day: 'Day 5 Target',
    title: 'Create Traveler Account',
    description:
      'Register a new account to save customized itineraries, book tours, and manage trips.',
    nextTo: '/login',
    nextLabel: 'Already have an account? Login',
  },
];

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          {UPCOMING_ROUTES.map((route) => (
            <Route
              key={route.path}
              path={route.path}
              element={<RoutePreviewCard {...route} />}
            />
          ))}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

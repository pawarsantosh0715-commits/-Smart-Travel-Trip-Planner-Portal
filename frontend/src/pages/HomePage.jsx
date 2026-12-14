import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import RoutePreviewCard from '../components/RoutePreviewCard.jsx';

const ROUTE_DIRECTORY = [
  { path: '/', label: 'Home & Destination Search', day: 'Day 2' },
  { path: '/planner', label: 'Interactive Trip Itinerary Builder', day: 'Days 3–4' },
  { path: '/checkout', label: 'Tour Booking Checkout', day: 'Day 6' },
  { path: '/my-trips', label: 'User My Trips & Cancellation', day: 'Day 7' },
  { path: '/admin', label: 'Admin Package & Booking Manager', day: 'Day 8' },
  { path: '/login', label: 'Login & Route Guards', day: 'Day 5' },
];

export default function HomePage() {
  const [apiStatus, setApiStatus] = useState('checking');

  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('API unreachable'))))
      .then((data) => {
        if (active) setApiStatus(data.status === 'ok' ? 'online' : 'offline');
      })
      .catch(() => {
        if (active) setApiStatus('offline');
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <RoutePreviewCard
        day="Day 1 Active • Day 2 Target"
        title="Smart Travel & Trip Planner Portal"
        description="Day 1 repository setup and client-side routing architecture are complete. On Day 2, this Home screen will connect the search bar and Budget/Duration/Season filters to the destination search REST API."
        nextTo="/planner"
        nextLabel="Preview Trip Planner Route"
      />

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Backend API Health</h2>
          <div className="mt-3 flex items-center gap-2 text-sm">
            {apiStatus === 'online' ? (
              <>
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                <span className="font-medium text-emerald-700">
                  Express API connected (/api/health)
                </span>
              </>
            ) : apiStatus === 'checking' ? (
              <span className="text-slate-500">Checking backend connection...</span>
            ) : (
              <>
                <AlertCircle className="h-5 w-5 text-amber-500" />
                <span className="text-slate-600">
                  Backend offline — start <code className="rounded bg-slate-100 px-1.5 py-0.5">backend/</code> on port 5000
                </span>
              </>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Configured Client Routes</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {ROUTE_DIRECTORY.map((route) => (
              <li key={route.path} className="flex items-center justify-between">
                <Link to={route.path} className="font-medium text-sky-700 hover:underline">
                  {route.label}
                </Link>
                <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                  {route.day}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

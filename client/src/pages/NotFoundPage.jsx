import { Link } from 'react-router-dom';

/** Simple 404 fallback page for unmatched routes. */
export default function NotFoundPage() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <p className="text-sm font-semibold text-sky-600">404</p>
      <h1 className="mt-2 text-2xl font-bold text-slate-900">Page not found</h1>
      <p className="mt-2 text-sm text-slate-600">
        The route you visited does not exist in this portal.
      </p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700"
      >
        Back to Home
      </Link>
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, AlertCircle, Compass, RefreshCw } from 'lucide-react';
import SearchFilterBar from '../components/SearchFilterBar.jsx';
import DestinationCard from '../components/DestinationCard.jsx';
import { checkApiHealth, searchDestinations } from '../services/destinationApi.js';

const DEFAULT_FILTERS = {
  q: '',
  budget: 'all',
  duration: 'all',
  season: 'all',
  category: 'all',
  sort: 'recommended',
};

function readFiltersFromParams(searchParams) {
  return {
    q: searchParams.get('q') ?? '',
    budget: searchParams.get('budget') || 'all',
    duration: searchParams.get('duration') || 'all',
    season: searchParams.get('season') || 'all',
    category: searchParams.get('category') || 'all',
    sort: searchParams.get('sort') || 'recommended',
  };
}

function buildSearchParams(filters) {
  const params = new URLSearchParams();
  if (filters.q.trim()) params.set('q', filters.q.trim());
  if (filters.budget !== 'all') params.set('budget', filters.budget);
  if (filters.duration !== 'all') params.set('duration', filters.duration);
  if (filters.season !== 'all') params.set('season', filters.season);
  if (filters.category !== 'all') params.set('category', filters.category);
  if (filters.sort !== 'recommended') params.set('sort', filters.sort);
  return params;
}

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => readFiltersFromParams(searchParams), [searchParams]);

  const [searchInput, setSearchInput] = useState(filters.q);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadTick, setReloadTick] = useState(0);
  const [apiStatus, setApiStatus] = useState('checking');

  useEffect(() => {
    setSearchInput(filters.q);
  }, [filters.q]);

  // Debounce text input updates into URL query params so typing triggers live API search smoothly.
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === filters.q.trim()) return undefined;

    const timer = setTimeout(() => {
      const next = { ...filters, q: trimmed };
      setSearchParams(buildSearchParams(next), { replace: true });
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput, filters, setSearchParams]);

  useEffect(() => {
    const controller = new AbortController();
    checkApiHealth({ signal: controller.signal })
      .then((data) => setApiStatus(data.status === 'ok' ? 'online' : 'offline'))
      .catch((err) => {
        if (err.name !== 'AbortError') setApiStatus('offline');
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    searchDestinations(filters, { signal: controller.signal })
      .then((data) => {
        setDestinations(Array.isArray(data.destinations) ? data.destinations : []);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Unable to fetch destinations.');
        setDestinations([]);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [filters, reloadTick]);

  const hasActiveFilters =
    Boolean(filters.q.trim()) ||
    filters.budget !== 'all' ||
    filters.duration !== 'all' ||
    filters.season !== 'all' ||
    filters.category !== 'all' ||
    filters.sort !== 'recommended';

  function handleFilterChange(key, value) {
    const next = { ...filters, q: searchInput.trim(), [key]: value };
    setSearchParams(buildSearchParams(next));
  }

  function handleSubmitSearch() {
    const next = { ...filters, q: searchInput.trim() };
    setSearchParams(buildSearchParams(next));
  }

  function handleResetFilters() {
    setSearchInput('');
    setSearchParams(buildSearchParams(DEFAULT_FILTERS));
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">
            Destination Explorer
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Find Your Next Trip Destination
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600 sm:text-base">
            Search curated destinations and filter tour packages by budget, trip duration, and ideal travel season.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 self-start rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs shadow-2xs sm:self-auto">
          {apiStatus === 'online' ? (
            <>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              <span className="font-medium text-emerald-700">API Connected</span>
            </>
          ) : apiStatus === 'checking' ? (
            <span className="text-slate-500">Checking API...</span>
          ) : (
            <>
              <AlertCircle className="h-4 w-4 text-amber-500" aria-hidden="true" />
              <span className="text-slate-600">API Offline (port 5000)</span>
            </>
          )}
        </div>
      </section>

      <SearchFilterBar
        searchInput={searchInput}
        onSearchInputChange={setSearchInput}
        filters={filters}
        onFilterChange={handleFilterChange}
        onSubmitSearch={handleSubmitSearch}
        onResetFilters={handleResetFilters}
        hasActiveFilters={hasActiveFilters}
      />

      <section aria-labelledby="catalog-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="catalog-heading" className="text-lg font-semibold text-slate-900">
            Destination Catalog
          </h2>
          <p role="status" aria-live="polite" className="text-sm text-slate-600">
            {loading
              ? 'Loading destinations...'
              : error
                ? 'Could not load catalog'
                : `${destinations.length} ${destinations.length === 1 ? 'destination' : 'destinations'} found`}
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800 sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
              <div>
                <p className="font-semibold">Unable to reach the destination search API</p>
                <p className="mt-0.5 text-rose-700">
                  {error}. Ensure the Express server in <code className="rounded bg-rose-100 px-1 py-0.5">backend/</code> is running on port 5000.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setReloadTick((tick) => tick + 1)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </button>
          </div>
        )}

        {loading && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="aspect-16/10 w-full rounded-xl bg-slate-200" />
                <div className="mt-4 h-4 w-24 rounded bg-slate-200" />
                <div className="mt-2 h-6 w-2/3 rounded bg-slate-200" />
                <div className="mt-3 h-4 w-full rounded bg-slate-100" />
                <div className="mt-2 h-4 w-5/6 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        )}

        {!loading && !error && destinations.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <Compass className="mx-auto h-10 w-10 text-slate-400" aria-hidden="true" />
            <h3 className="mt-3 text-base font-semibold text-slate-900">
              No destinations match your current filters
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Try broadening your budget, duration, or season selection, or clear your search keywords.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-5 inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700"
              >
                Reset All Filters
              </button>
            )}
          </div>
        )}

        {!loading && !error && destinations.length > 0 && (
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {destinations.map((destination) => (
              <li key={destination.destination_id}>
                <DestinationCard destination={destination} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

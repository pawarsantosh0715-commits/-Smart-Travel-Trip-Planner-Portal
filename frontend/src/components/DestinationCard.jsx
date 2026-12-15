import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Clock, Sun, ArrowRight, Compass } from 'lucide-react';

function formatPrice(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDuration(minDays, maxDays) {
  if (minDays === maxDays) {
    return `${minDays} ${minDays === 1 ? 'Day' : 'Days'}`;
  }
  return `${minDays}–${maxDays} Days`;
}

/**
 * Displays a destination card with matching package price, duration, season, and planner link.
 */
export default function DestinationCard({ destination }) {
  const [imageError, setImageError] = useState(false);

  const plannerPath = destination.featured_package
    ? `/planner/${destination.featured_package.package_id}`
    : '/planner';

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
      <div className="relative aspect-16/10 w-full overflow-hidden bg-slate-100">
        {destination.image_url && !imageError ? (
          <img
            src={destination.image_url}
            alt={`${destination.name} in ${destination.city}, ${destination.country}`}
            loading="lazy"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-sky-100 to-slate-200 text-sky-700">
            <Compass className="h-10 w-10" aria-hidden="true" />
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-slate-800 shadow-xs backdrop-blur-xs">
          {destination.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1.5 text-xs font-medium text-sky-700">
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            {destination.city}, {destination.country}
          </span>
        </div>

        <h2 className="mt-1.5 text-lg font-bold tracking-tight text-slate-900">
          {destination.name}
        </h2>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
          {destination.description}
        </p>

        <dl className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
          <div className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-1.5 text-slate-500">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Duration
            </dt>
            <dd className="font-medium text-slate-800">
              {formatDuration(destination.min_duration_days, destination.max_duration_days)}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-1.5 text-slate-500">
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              Best Season
            </dt>
            <dd className="text-right font-medium text-slate-800">
              {destination.best_time_to_visit}
            </dd>
          </div>
        </dl>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div>
            <p className="text-xs text-slate-500">
              From{' '}
              <span className="text-base font-bold text-slate-900">
                {formatPrice(destination.starting_price)}
              </span>
              /person
            </p>
            <p className="text-xs text-slate-500">
              {destination.package_count}{' '}
              {destination.package_count === 1 ? 'package' : 'packages'} matched
            </p>
          </div>

          <Link
            to={plannerPath}
            aria-label={`Plan trip to ${destination.name}`}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            Plan Trip
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

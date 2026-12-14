import { Link } from 'react-router-dom';
import { Calendar, ArrowRight } from 'lucide-react';

/** Reusable Day-1 scaffold card for upcoming feature screens. */
export default function RoutePreviewCard({ day, title, description, nextTo, nextLabel }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">
        <Calendar className="h-3.5 w-3.5" />
        {day}
      </span>
      <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
        {title}
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
        {description}
      </p>
      {nextTo && (
        <div className="mt-6">
          <Link
            to={nextTo}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700"
          >
            {nextLabel}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </section>
  );
}

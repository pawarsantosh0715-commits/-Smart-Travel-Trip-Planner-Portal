import { Search, SlidersHorizontal, RotateCcw, X } from 'lucide-react';

export const BUDGET_OPTIONS = [
  { value: 'all', label: 'All Budgets' },
  { value: 'budget', label: 'Budget (Under $500)' },
  { value: 'mid', label: 'Mid-Range ($500 – $1,200)' },
  { value: 'luxury', label: 'Luxury ($1,200+)' },
];

export const DURATION_OPTIONS = [
  { value: 'all', label: 'Any Duration' },
  { value: 'short', label: 'Short Trip (1–3 Days)' },
  { value: 'medium', label: 'Classic (4–6 Days)' },
  { value: 'long', label: 'Extended (7+ Days)' },
];

export const SEASON_OPTIONS = [
  { value: 'all', label: 'All Seasons' },
  { value: 'Winter', label: 'Winter' },
  { value: 'Summer', label: 'Summer' },
  { value: 'Spring', label: 'Spring' },
  { value: 'Autumn', label: 'Autumn' },
  { value: 'Monsoon', label: 'Monsoon' },
];

export const CATEGORY_OPTIONS = ['all', 'Beach', 'Mountain', 'Heritage', 'Adventure', 'City'];

export const SORT_OPTIONS = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'duration_asc', label: 'Duration: Short to Long' },
];

/**
 * Accessible Home search bar and catalog filter controls (Budget, Duration, Season, Category, Sort).
 */
export default function SearchFilterBar({
  searchInput,
  onSearchInputChange,
  filters,
  onFilterChange,
  onSubmitSearch,
  onResetFilters,
  hasActiveFilters,
}) {
  function handleSubmit(event) {
    event.preventDefault();
    onSubmitSearch();
  }

  return (
    <search aria-label="Destination search and catalog filters">
      <form
        action="/"
        method="GET"
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label
              htmlFor="destination-search"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Search destination, city, or activity
            </label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              />
              <input
                id="destination-search"
                name="q"
                type="search"
                value={searchInput}
                onChange={(e) => onSearchInputChange(e.target.value)}
                placeholder="e.g., Goa, Manali, Kyoto, rafting, beaches..."
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                enterKeyHint="search"
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-base text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => onSearchInputChange('')}
                  aria-label="Clear search query"
                  className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 sm:flex-none"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              Search
            </button>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-600"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Reset
              </button>
            )}
          </div>
        </div>

        <fieldset className="mt-5 border-t border-slate-100 pt-4">
          <legend className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Catalog Filters
          </legend>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="filter-budget"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Budget (Per Person)
              </label>
              <select
                id="filter-budget"
                name="budget"
                value={filters.budget}
                onChange={(e) => onFilterChange('budget', e.target.value)}
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20 sm:text-sm"
              >
                {BUDGET_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-duration"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Duration
              </label>
              <select
                id="filter-duration"
                name="duration"
                value={filters.duration}
                onChange={(e) => onFilterChange('duration', e.target.value)}
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20 sm:text-sm"
              >
                {DURATION_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-season"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Best Season
              </label>
              <select
                id="filter-season"
                name="season"
                value={filters.season}
                onChange={(e) => onFilterChange('season', e.target.value)}
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20 sm:text-sm"
              >
                {SEASON_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-sort"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Sort Results
              </label>
              <select
                id="filter-sort"
                name="sort"
                value={filters.sort}
                onChange={(e) => onFilterChange('sort', e.target.value)}
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20 sm:text-sm"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Travel category">
            <span className="mr-1 text-xs font-medium text-slate-500">Style:</span>
            {CATEGORY_OPTIONS.map((category) => {
              const selected = filters.category === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onFilterChange('category', category)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                    selected
                      ? 'bg-sky-600 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {category === 'all' ? 'All Styles' : category}
                </button>
              );
            })}
          </div>
        </fieldset>
      </form>
    </search>
  );
}

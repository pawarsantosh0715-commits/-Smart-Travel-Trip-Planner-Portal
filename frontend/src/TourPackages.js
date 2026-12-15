import React, { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "./Navbar";
import { fetchDestinations } from "./api/destinationsApi";
import "./TourPackages.css";

const BUDGET_OPTIONS = [
  { label: "All Budgets", value: "all" },
  { label: "Budget (Up to $500)", value: "budget" },
  { label: "Mid-Range ($501 – $1,200)", value: "mid" },
  { label: "Luxury ($1,200+)", value: "luxury" },
];

const DURATION_OPTIONS = [
  { label: "All Durations", value: "all" },
  { label: "1–3 Days (Short)", value: "short" },
  { label: "4–6 Days (Medium)", value: "medium" },
  { label: "7+ Days (Long)", value: "long" },
];

const SEASON_OPTIONS = [
  { label: "All Seasons", value: "all" },
  { label: "Winter", value: "Winter" },
  { label: "Summer", value: "Summer" },
  { label: "Spring", value: "Spring" },
  { label: "Autumn", value: "Autumn" },
  { label: "Monsoon", value: "Monsoon" },
];

const CATEGORY_OPTIONS = [
  { label: "All Categories", value: "all" },
  { label: "Beach", value: "Beach" },
  { label: "Mountain", value: "Mountain" },
  { label: "Heritage", value: "Heritage" },
  { label: "Adventure", value: "Adventure" },
  { label: "City", value: "City" },
];

const SORT_OPTIONS = [
  { label: "Recommended", value: "recommended" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
  { label: "Duration: Shortest", value: "duration_asc" },
  { label: "Duration: Longest", value: "duration_desc" },
];

function formatDurationRange(minDays, maxDays) {
  if (minDays === maxDays) {
    return `${minDays} ${minDays === 1 ? "Day" : "Days"}`;
  }
  return `${minDays}–${maxDays} Days`;
}

function TourPackages() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(true);

  const initialQuery =
    searchParams.get("q") || searchParams.get("destination") || "";
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [selectedBudget, setSelectedBudget] = useState(
    searchParams.get("budget") || "all"
  );
  const [selectedDuration, setSelectedDuration] = useState(
    searchParams.get("duration") || "all"
  );
  const [selectedSeason, setSelectedSeason] = useState(
    searchParams.get("season") || "all"
  );
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get("category") || "all"
  );
  const [sortBy, setSortBy] = useState(
    searchParams.get("sort") || "recommended"
  );

  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadToken, setReloadToken] = useState(0);

  // Sync local query if URL changes externally (e.g. from Navbar or Home link)
  useEffect(() => {
    const urlQuery =
      searchParams.get("q") || searchParams.get("destination") || "";
    const urlBudget = searchParams.get("budget") || "all";
    const urlDuration = searchParams.get("duration") || "all";
    const urlSeason = searchParams.get("season") || "all";
    const urlCategory = searchParams.get("category") || "all";
    const urlSort = searchParams.get("sort") || "recommended";

    setSearchQuery(urlQuery);
    setDebouncedQuery(urlQuery);
    setSelectedBudget(urlBudget);
    setSelectedDuration(urlDuration);
    setSelectedSeason(urlSeason);
    setSelectedCategory(urlCategory);
    setSortBy(urlSort);
  }, [searchParams]);

  // Debounce text search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Keep URL search params in sync with active filters
  const syncUrlParams = useCallback(
    (next) => {
      const params = new URLSearchParams();
      if (next.q && next.q.trim()) params.set("q", next.q.trim());
      if (next.budget && next.budget !== "all") params.set("budget", next.budget);
      if (next.duration && next.duration !== "all")
        params.set("duration", next.duration);
      if (next.season && next.season !== "all") params.set("season", next.season);
      if (next.category && next.category !== "all")
        params.set("category", next.category);
      if (next.sort && next.sort !== "recommended") params.set("sort", next.sort);
      setSearchParams(params, { replace: true });
    },
    [setSearchParams]
  );

  useEffect(() => {
    syncUrlParams({
      q: debouncedQuery,
      budget: selectedBudget,
      duration: selectedDuration,
      season: selectedSeason,
      category: selectedCategory,
      sort: sortBy,
    });
  }, [
    debouncedQuery,
    selectedBudget,
    selectedDuration,
    selectedSeason,
    selectedCategory,
    sortBy,
    syncUrlParams,
  ]);

  // Fetch destinations from Jash's destination search REST API
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    fetchDestinations(
      {
        q: debouncedQuery,
        budget: selectedBudget,
        duration: selectedDuration,
        season: selectedSeason,
        category: selectedCategory,
        sort: sortBy,
      },
      { signal: controller.signal }
    )
      .then((data) => {
        setDestinations(Array.isArray(data.destinations) ? data.destinations : []);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setError(err.message || "Unable to load destinations.");
        setLoading(false);
      });

    return () => controller.abort();
  }, [
    debouncedQuery,
    selectedBudget,
    selectedDuration,
    selectedSeason,
    selectedCategory,
    sortBy,
    reloadToken,
  ]);

  const handleResetFilters = () => {
    setSearchQuery("");
    setDebouncedQuery("");
    setSelectedBudget("all");
    setSelectedDuration("all");
    setSelectedSeason("all");
    setSelectedCategory("all");
    setSortBy("recommended");
  };

  return (
    <div className="tour-page">
      <Navbar />

      {/* Page Hero */}
      <section className="tour-hero">
        <div className="tour-hero-content">
          <span className="tour-tag">EXPLORE OUR PACKAGES</span>
          <h1>
            Find Your Perfect
            <br />
            <span>Travel Experience</span>
          </h1>
          <p>
            Discover amazing destinations and unforgettable
            journeys with AVIORA.
          </p>
        </div>
      </section>

      {/* Packages Section */}
      <section className="packages-section">
        <div className="packages-header">
          <div>
            <span className="section-tag">TRAVEL COLLECTION</span>
            <h2>Destinations & Tour Packages</h2>
            <p>Search and filter curated destinations by budget, duration, and season.</p>
          </div>

          <button
            className="filter-toggle"
            onClick={() => setShowFilters(!showFilters)}
          >
            <i className="bi bi-sliders"></i>{" "}
            {showFilters ? "Hide Filters" : "Show Filters"}
          </button>
        </div>

        <div className="packages-layout">
          {/* Filter Sidebar */}
          {showFilters && (
            <aside className="filter-sidebar">
              <div className="filter-heading">
                <h3>Filters</h3>
                <button type="button" onClick={handleResetFilters}>
                  Reset
                </button>
              </div>

              {/* Search Filter */}
              <div className="filter-group">
                <h4>Search Destination</h4>
                <input
                  type="text"
                  className="form-control catalog-search-input"
                  placeholder="City, country, or keyword..."
                  aria-label="Filter by keyword"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* Budget Filter */}
              <div className="filter-group">
                <h4>Budget</h4>
                <select
                  className="form-select"
                  aria-label="Filter by budget"
                  value={selectedBudget}
                  onChange={(e) => setSelectedBudget(e.target.value)}
                >
                  {BUDGET_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Duration Filter */}
              <div className="filter-group">
                <h4>Trip Duration</h4>
                {DURATION_OPTIONS.map((duration) => (
                  <label className="duration-option" key={duration.value}>
                    <input
                      type="radio"
                      name="duration"
                      value={duration.value}
                      checked={selectedDuration === duration.value}
                      onChange={(e) => setSelectedDuration(e.target.value)}
                    />
                    <span>{duration.label}</span>
                  </label>
                ))}
              </div>

              {/* Season Filter */}
              <div className="filter-group">
                <h4>Best Season</h4>
                <select
                  className="form-select"
                  aria-label="Filter by season"
                  value={selectedSeason}
                  onChange={(e) => setSelectedSeason(e.target.value)}
                >
                  {SEASON_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Category Filter */}
              <div className="filter-group">
                <h4>Category</h4>
                <select
                  className="form-select"
                  aria-label="Filter by category"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  {CATEGORY_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </aside>
          )}

          {/* Destination Cards */}
          <div className="packages-content">
            <div className="results-info results-toolbar">
              <p>
                {loading ? (
                  "Searching destinations..."
                ) : (
                  <>
                    Showing <strong>{destinations.length}</strong>{" "}
                    {destinations.length === 1 ? "destination" : "destinations"}
                    {debouncedQuery.trim() ? (
                      <>
                        {" "}
                        for <strong>"{debouncedQuery.trim()}"</strong>
                      </>
                    ) : null}
                  </>
                )}
              </p>

              <select
                className="form-select sort-select"
                aria-label="Sort destinations"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {error && (
              <div className="no-packages">
                <i className="bi bi-exclamation-triangle"></i>
                <h3>Could Not Load Destinations</h3>
                <p>{error}</p>
                <button
                  type="button"
                  className="package-btn border-0 mt-2"
                  onClick={() => setReloadToken((c) => c + 1)}
                >
                  Retry
                </button>
              </div>
            )}

            {!error && loading && (
              <div className="no-packages">
                <i className="bi bi-hourglass-split"></i>
                <h3>Loading Destinations...</h3>
                <p>Fetching matching packages from the catalog.</p>
              </div>
            )}

            {!error && !loading && destinations.length > 0 && (
              <div className="package-grid">
                {destinations.map((dest) => {
                  const featured = dest.featured_package;
                  return (
                    <div className="package-card" key={dest.destination_id}>
                      <div className="package-image">
                        <img
                          src={dest.image_url}
                          alt={dest.name}
                          onError={(e) => {
                            e.currentTarget.src = "/tour/hero.png";
                          }}
                        />

                        <span className="duration-badge">
                          <i className="bi bi-clock"></i>
                          {formatDurationRange(
                            dest.min_duration_days,
                            dest.max_duration_days
                          )}
                        </span>

                        <span className="rating-badge">
                          {dest.category}
                        </span>
                      </div>

                      <div className="package-info">
                        <span className="package-location">
                          <i className="bi bi-geo-alt"></i>
                          {dest.city}, {dest.country}
                        </span>

                        <h3>{dest.name}</h3>
                        <p>
                          {featured ? featured.title : dest.description}
                        </p>

                        <div className="destination-meta">
                          <span>
                            <i className="bi bi-sun"></i> {dest.best_time_to_visit}
                          </span>
                          <span>
                            {dest.package_count}{" "}
                            {dest.package_count === 1 ? "package" : "packages"}
                          </span>
                        </div>

                        <div className="package-bottom">
                          <div className="package-price">
                            <span>Starting from</span>
                            <h4>
                              ${dest.starting_price.toLocaleString("en-US")}
                              <small> / person</small>
                            </h4>
                          </div>

                          <a
                            href={`/booking/${dest.destination_id}`}
                            className="package-btn"
                          >
                            Explore <i className="bi bi-arrow-right"></i>
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {!error && !loading && destinations.length === 0 && (
              <div className="no-packages">
                <i className="bi bi-search"></i>
                <h3>No Destinations Found</h3>
                <p>
                  Try adjusting your search keyword, budget, duration, or season
                  filters.
                </p>
                <button
                  type="button"
                  className="package-btn border-0 mt-2"
                  onClick={handleResetFilters}
                >
                  Reset Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default TourPackages;

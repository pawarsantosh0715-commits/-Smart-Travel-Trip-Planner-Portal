import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "./Navbar";
import "./TourPackages.css";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000";

function TourPackages() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSearch = searchParams.get("search") || "";

  const [showFilters, setShowFilters] = useState(true);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedDestination, setSelectedDestination] = useState(
    initialSearch || "All"
  );
  const [maxPrice, setMaxPrice] = useState(50000);
  const [selectedDuration, setSelectedDuration] = useState("All");

  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const paramSearch = searchParams.get("search") || "";
    setSearchQuery(paramSearch);
    if (paramSearch) {
      setSelectedDestination("All");
    }
  }, [searchParams]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    const params = new URLSearchParams();
    const activeSearch =
      selectedDestination !== "All" ? selectedDestination : searchQuery.trim();
    if (activeSearch) params.set("search", activeSearch);
    params.set("maxBudget", String(maxPrice));

    if (selectedDuration === "Short") {
      params.set("minDuration", "1");
      params.set("maxDuration", "3");
    } else if (selectedDuration === "Medium") {
      params.set("minDuration", "4");
      params.set("maxDuration", "5");
    } else if (selectedDuration === "Long") {
      params.set("minDuration", "6");
    }

    params.set("sort", "popularity");
    params.set("limit", "50");

    fetch(`${API_BASE}/api/trips?${params.toString()}`, {
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to fetch packages (${res.status})`);
        return res.json();
      })
      .then((data) => {
        const mapped = (data.trips || []).map((trip) => ({
          id: trip._id,
          name: trip.title,
          destination: trip.destination?.name || "Unknown",
          image: trip.destination?.imageUrl || "/home/goa.jpg",
          price: trip.pricePerPerson,
          duration: `${trip.durationDays} Days / ${Math.max(1, trip.durationDays - 1)} Nights`,
          days: trip.durationDays,
          popularity: trip.popularity ?? 0,
          description: trip.description || trip.destination?.description || "",
        }));
        setPackages(mapped);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setError(err.message || "Unable to load tour packages.");
          setPackages([]);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [searchQuery, selectedDestination, maxPrice, selectedDuration]);

  const handleReset = () => {
    setSearchQuery("");
    setSelectedDestination("All");
    setMaxPrice(50000);
    setSelectedDuration("All");
    setSearchParams({});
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
            <h2>Tour Packages</h2>
            <p>Discover your next adventure with us.</p>
          </div>

          <button
            className="filter-toggle"
            onClick={() => setShowFilters(!showFilters)}
          >
            <i className="bi bi-sliders"></i>
            {showFilters ? "Hide Filters" : "Show Filters"}
          </button>
        </div>

        <div className="packages-layout">
          {/* Filter Sidebar */}
          {showFilters && (
            <aside className="filter-sidebar">
              <div className="filter-heading">
                <h3>Filters</h3>
                <button onClick={handleReset}>Reset</button>
              </div>

              {/* Destination Filter */}
              <div className="filter-group">
                <h4>Destination</h4>

                <select
                  className="form-select"
                  value={selectedDestination}
                  onChange={(e) => {
                    setSelectedDestination(e.target.value);
                    setSearchQuery("");
                  }}
                >
                  <option value="All">All Destinations</option>
                  <option value="Goa">Goa</option>
                  <option value="Dubai">Dubai</option>
                  <option value="Manali">Manali</option>
                  <option value="Bali">Bali</option>
                  <option value="Kashmir">Kashmir</option>
                  <option value="Switzerland">Switzerland</option>
                </select>
              </div>

              {/* Price Filter */}
              <div className="filter-group">
                <h4>Price Range</h4>

                <input
                  type="range"
                  className="form-range"
                  min="5000"
                  max="50000"
                  step="1000"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                />

                <div className="price-values">
                  <span>₹5,000</span>
                  <strong>₹{maxPrice.toLocaleString("en-IN")}</strong>
                </div>
              </div>

              {/* Duration Filter */}
              <div className="filter-group">
                <h4>Trip Duration</h4>

                {[
                  { label: "All Durations", value: "All" },
                  { label: "1–3 Days", value: "Short" },
                  { label: "4–5 Days", value: "Medium" },
                  { label: "6+ Days", value: "Long" },
                ].map((duration) => (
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
            </aside>
          )}

          {/* Package Cards */}
          <div className="packages-content">
            <div className="results-info">
              <p>
                {loading ? (
                  "Loading packages..."
                ) : (
                  <>
                    Showing <strong>{packages.length}</strong> packages
                    {searchQuery ? ` for "${searchQuery}"` : ""}
                  </>
                )}
              </p>
            </div>

            {error && (
              <div className="no-packages">
                <i className="bi bi-exclamation-triangle"></i>
                <h3>Unable to load packages</h3>
                <p>{error}</p>
              </div>
            )}

            {!loading && !error && (
              <div className="package-grid">
                {packages.map((pkg) => (
                  <div className="package-card" key={pkg.id}>
                    <div className="package-image">
                      <img src={pkg.image} alt={pkg.destination} />

                      <span className="duration-badge">
                        <i className="bi bi-clock"></i>
                        {pkg.duration}
                      </span>

                      <span className="rating-badge">
                        <i className="bi bi-fire"></i>
                        {pkg.popularity} booked
                      </span>
                    </div>

                    <div className="package-info">
                      <span className="package-location">
                        <i className="bi bi-geo-alt"></i>
                        {pkg.destination}
                      </span>

                      <h3>{pkg.name}</h3>
                      <p>{pkg.description}</p>

                      <div className="package-bottom">
                        <div className="package-price">
                          <span>Starting from</span>
                          <h4>
                            ₹{pkg.price.toLocaleString("en-IN")}
                            <small> / person</small>
                          </h4>
                        </div>

                        <a
                          href={`/booking/${pkg.destination.toLowerCase()}`}
                          className="package-btn"
                        >
                          Explore <i className="bi bi-arrow-right"></i>
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!loading && !error && packages.length === 0 && (
              <div className="no-packages">
                <i className="bi bi-search"></i>
                <h3>No Packages Found</h3>
                <p>Try changing your filters to find a package.</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default TourPackages;

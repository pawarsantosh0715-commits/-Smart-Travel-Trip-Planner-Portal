
import React, { useState } from "react";
import Navbar from "./Navbar";
import "./TourPackages.css";

function TourPackages() {
  const [showFilters, setShowFilters] = useState(true);
  const [selectedDestination, setSelectedDestination] = useState("All");
  const [maxPrice, setMaxPrice] = useState(50000);
  const [selectedDuration, setSelectedDuration] = useState("All");

  const packages = [
    {
      id: 1,
      name: "Goa Beach Escape",
      destination: "Goa",
      image: "/home/goa.jpg",
      price: 8999,
      duration: "3 Days / 2 Nights",
      days: 3,
      rating: 4.8,
      description: "Enjoy beautiful beaches and relaxing moments."
    },
    {
      id: 2,
      name: "Dubai Luxury Tour",
      destination: "Dubai",
      image: "/home/du1.jpg",
      price: 24999,
      duration: "5 Days / 4 Nights",
      days: 5,
      rating: 4.9,
      description: "Explore luxury, shopping, and desert adventures."
    },
    {
      id: 3,
      name: "Manali Mountain Trip",
      destination: "Manali",
      image: "/home/manali.jpg",
      price: 12999,
      duration: "4 Days / 3 Nights",
      days: 4,
      rating: 4.7,
      description: "Discover mountains and beautiful snowy views."
    },
    {
      id: 4,
      name: "Bali Tropical Holiday",
      destination: "Bali",
      image: "/home/bali.webp",
      price: 29999,
      duration: "6 Days / 5 Nights",
      days: 6,
      rating: 4.9,
      description: "Experience tropical beaches and island beauty."
    },
    {
      id: 5,
      name: "Kashmir Paradise",
      destination: "Kashmir",
      image: "/home/kashmir.jpg",
      price: 15999,
      duration: "5 Days / 4 Nights",
      days: 5,
      rating: 4.8,
      description: "Enjoy scenic valleys and unforgettable landscapes."
    },
    {
      id: 6,
      name: "Switzerland Dream Tour",
      destination: "Switzerland",
      image: "/home/swit.jpg",
      price: 49999,
      duration: "7 Days / 6 Nights",
      days: 7,
      rating: 5.0,
      description: "Explore stunning mountains and beautiful cities."
    }
  ];

  const filteredPackages = packages.filter((pkg) => {
    const destinationMatch =
      selectedDestination === "All" ||
      pkg.destination === selectedDestination;

    const priceMatch = pkg.price <= maxPrice;

    const durationMatch =
      selectedDuration === "All" ||
      (selectedDuration === "Short" && pkg.days <= 3) ||
      (selectedDuration === "Medium" && pkg.days >= 4 && pkg.days <= 5) ||
      (selectedDuration === "Long" && pkg.days >= 6);

    return destinationMatch && priceMatch && durationMatch;
  });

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
                <button
                  onClick={() => {
                    setSelectedDestination("All");
                    setMaxPrice(50000);
                    setSelectedDuration("All");
                  }}
                >
                  Reset
                </button>
              </div>

              {/* Destination Filter */}
              <div className="filter-group">
                <h4>Destination</h4>

                <select
                  className="form-select"
                  value={selectedDestination}
                  onChange={(e) =>
                    setSelectedDestination(e.target.value)
                  }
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
                  onChange={(e) =>
                    setMaxPrice(Number(e.target.value))
                  }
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
                  { label: "6+ Days", value: "Long" }
                ].map((duration) => (
                  <label className="duration-option" key={duration.value}>
                    <input
                      type="radio"
                      name="duration"
                      value={duration.value}
                      checked={selectedDuration === duration.value}
                      onChange={(e) =>
                        setSelectedDuration(e.target.value)
                      }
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
                Showing <strong>{filteredPackages.length}</strong> packages
              </p>
            </div>

            <div className="package-grid">
              {filteredPackages.map((pkg) => (
                <div className="package-card" key={pkg.id}>
                  <div className="package-image">
                    <img src={pkg.image} alt={pkg.destination} />

                    <span className="duration-badge">
                      <i className="bi bi-clock"></i>
                      {pkg.duration}
                    </span>

                    <span className="rating-badge">
                      <i className="bi bi-star-fill"></i>
                      {pkg.rating}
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

            {filteredPackages.length === 0 && (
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


import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  ArrowRight,
  Heart,
  SlidersHorizontal,
  X,
  Compass,
  Globe,
  Waves,
  Mountain,
  Building2,
  ArrowUpDown,
} from "lucide-react";


import "./Destinations.css";

// DESTINATION DATA
export const destinationData = [
  {
    id: "bali",
    name: "Bali",
    country: "Indonesia",
    category: "Beach",
    price: 25000,
    imageClass: "destination-bali",
  },
  {
    id: "swiss",
    name: "Swiss Alps",
    country: "Switzerland",
    category: "Mountain",
    price: 65000,
    imageClass: "destination-swiss",
  },
  {
    id: "paris",
    name: "Paris",
    country: "France",
    category: "City",
    price: 55000,
    imageClass: "destination-paris",
  },
  {
    id: "maldives",
    name: "Maldives",
    country: "Maldives",
    category: "Beach",
    price: 45000,
    imageClass: "destination-maldives",
  },
  {
    id: "dubai",
    name: "Dubai",
    country: "UAE",
    category: "City",
    price: 35000,
    imageClass: "destination-dubai",
  },
  {
    id: "manali",
    name: "Manali",
    country: "India",
    category: "Mountain",
    price: 12000,
    imageClass: "destination-manali",
  },
];

const categories = [
  { name: "All", icon: Compass },
  { name: "Beach", icon: Waves },
  { name: "Mountain", icon: Mountain },
  { name: "City", icon: Building2 },
];

function Destinations() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [sortOrder, setSortOrder] = useState("default");
  const [favourites, setFavourites] = useState([]);
  const [showFavourites, setShowFavourites] = useState(false);

  const toggleFavourite = (id) => {
    setFavourites((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  const filteredDestinations = useMemo(() => {
    let result = destinationData.filter((destination) => {
      const matchesSearch =
        destination.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        destination.country.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory =
        activeCategory === "All" ||
        destination.category === activeCategory;

      const matchesFavourite =
        !showFavourites || favourites.includes(destination.id);

      return matchesSearch && matchesCategory && matchesFavourite;
    });

    if (sortOrder === "low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortOrder === "high") {
      result.sort((a, b) => b.price - a.price);
    }

    return result;
  }, [
    searchTerm,
    activeCategory,
    sortOrder,
    favourites,
    showFavourites,
  ]);

  const clearFilters = () => {
    setSearchTerm("");
    setActiveCategory("All");
    setSortOrder("default");
    setShowFavourites(false);
  };

  return (
    <>
     

      <main className="destinations-page">

        {/* PAGE HEADER */}
        <section className="destinations-header">
          <div className="destinations-heading">
            <span className="destinations-label">
              <Globe size={16} />
              EXPLORE THE WORLD
            </span>

            <h1>
              Discover Your Next
              <span> Destination</span>
            </h1>

            <p>
              Explore beautiful destinations, discover new experiences
              and plan your next unforgettable journey.
            </p>
          </div>

          {/* SEARCH */}
          <div className="destination-search-wrapper">
            <Search size={21} />

            <input
              type="text"
              placeholder="Search destination or country..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            {searchTerm && (
              <button
                className="clear-search"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
              >
                <X size={18} />
              </button>
            )}
          </div>
        </section>

        {/* STATS */}
        <section className="destination-stats">
          <div className="destination-stat">
            <div className="stat-icon">
              <Globe size={22} />
            </div>
            <div>
              <h3>06+</h3>
              <p>Destinations</p>
            </div>
          </div>

          <div className="destination-stat">
            <div className="stat-icon">
              <Compass size={22} />
            </div>
            <div>
              <h3>03</h3>
              <p>Travel Categories</p>
            </div>
          </div>

          <div className="destination-stat">
            <div className="stat-icon">
              <Heart size={22} />
            </div>
            <div>
              <h3>{favourites.length}</h3>
              <p>Your Favourites</p>
            </div>
          </div>
        </section>

        {/* DESTINATION SECTION */}
        <section className="destination-section">

          <div className="destination-section-heading">
            <div>
              <span className="section-small-label">
                FIND YOUR PLACE
              </span>
              <h2>Popular Destinations</h2>
              <p>Choose a destination for your next adventure.</p>
            </div>

            <div className="destination-result-count">
              {filteredDestinations.length} destinations found
            </div>
          </div>

          {/* FILTERS */}
          <div className="destination-controls">

            <div className="destination-categories">
              {categories.map((category) => {
                const Icon = category.icon;

                return (
                  <button
                    key={category.name}
                    className={`category-filter ${
                      activeCategory === category.name ? "active" : ""
                    }`}
                    onClick={() => setActiveCategory(category.name)}
                  >
                    <Icon size={17} />
                    {category.name}
                  </button>
                );
              })}
            </div>

            <div className="destination-extra-controls">

              <button
                className={`favourite-filter ${
                  showFavourites ? "active" : ""
                }`}
                onClick={() => setShowFavourites(!showFavourites)}
              >
                <Heart size={17} />
                Favourites
              </button>

              <div className="destination-sort">
                <ArrowUpDown size={17} />

                <select
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  aria-label="Sort destinations by price"
                >
                  <option value="default">Sort by</option>
                  <option value="low">Price: Low to High</option>
                  <option value="high">Price: High to Low</option>
                </select>
              </div>

            </div>
          </div>

          {/* DESTINATION CARDS */}
          {filteredDestinations.length > 0 ? (
            <div className="destinations-grid">

              {filteredDestinations.map((destination) => (
                <article
                  className="destination-card"
                  key={destination.id}
                >
                  <div
                    className={`destination-card-image ${destination.imageClass}`}
                  >

                    {/* CATEGORY */}
                    <span className="destination-category">
                      {destination.category}
                    </span>

                    {/* FAVOURITE */}
                    <button
                      className={`destination-favourite ${
                        favourites.includes(destination.id)
                          ? "selected"
                          : ""
                      }`}
                      onClick={() => toggleFavourite(destination.id)}
                      aria-label="Toggle favourite"
                    >
                      <Heart
                        size={21}
                        fill={
                          favourites.includes(destination.id)
                            ? "#0eaa9a"
                            : "none"
                        }
                      />
                    </button>

                    {/* GLASS INFORMATION PANEL */}
                    <div className="destination-glass-info">

                      <span className="destination-kicker">
                        DISCOVER DESTINATION
                      </span>

                      <h2>{destination.name}</h2>

                      <div className="destination-price-row">
                        <div>
                          <span>Starting from</span>

                          <h3>
                            ₹{destination.price.toLocaleString("en-IN")}
                          </h3>
                        </div>

                        <Link
                          to={`/destination/${destination.id}`}
                          className="destination-arrow"
                          aria-label={`Explore ${destination.name}`}
                        >
                          <ArrowRight size={24} />
                        </Link>
                      </div>

                    </div>
                  </div>
                </article>
              ))}

            </div>
          ) : (
            <div className="destination-empty">
              <div className="empty-icon">
                <Search size={35} />
              </div>

              <h3>No destinations found</h3>

              <p>
                Try another search or change your selected filters.
              </p>

              <button onClick={clearFilters}>
                Clear Filters
              </button>
            </div>
          )}

        </section>

        {/* BOTTOM CTA */}
        <section className="destination-cta">
          <div className="cta-content">
            <span>YOUR NEXT ADVENTURE STARTS HERE</span>

            <h2>
              Ready to explore
              <br />
              somewhere new?
            </h2>

            <p>
              Create your own travel experience with our smart trip planner.
            </p>

            <Link to="/itinerary-builder" className="destination-cta-button">
              Plan Your Trip
              <ArrowRight size={19} />
            </Link>
          </div>

          <div className="cta-decoration">
            <Compass size={150} strokeWidth={0.7} />
          </div>
        </section>

      </main>

    
    </>
  );
}

export default Destinations;

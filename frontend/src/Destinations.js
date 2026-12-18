
import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  MapPin,
  ArrowRight,
  Star,
  Heart,
  SlidersHorizontal,
  X,
  Compass,
  Globe,
  Mountain,
  Waves,
  Building2,
  ArrowUpDown
} from "lucide-react";

import "./Destinations.css";

export const destinationData = [
  {
    id: 1,
    name: "Bali",
    country: "Indonesia",
    category: "Beach",
    rating: 4.9,
    price: 25000,
    imageClass: "destination-bali",
    
  },
  {
    id: 2,
    name: "Swiss Alps",
    country: "Switzerland",
    category: "Mountain",
    rating: 4.9,
    price: 65000,
    imageClass: "destination-swiss",
    description:
      "Experience breathtaking mountain views and beautiful alpine villages."
  },
  {
    id: 3,
    name: "Paris",
    country: "France",
    category: "City",
    rating: 4.8,
    price: 55000,
    imageClass: "destination-paris",
    description:
      "Explore romantic streets, famous landmarks and French culture."
  },
  {
    id: 4,
    name: "Maldives",
    country: "Maldives",
    category: "Beach",
    rating: 5.0,
    price: 45000,
    imageClass: "destination-maldives",
    description:
      "Enjoy crystal-clear waters and unforgettable island experiences."
  },
  {
    id: 5,
    name: "Dubai",
    country: "UAE",
    category: "City",
    rating: 4.7,
    price: 35000,
    imageClass: "destination-dubai",
    description:
      "Discover modern architecture, shopping and desert adventures."
  },
  {
    id: 6,
    name: "Manali",
    country: "India",
    category: "Mountain",
    rating: 4.8,
    price: 12000,
    imageClass: "destination-manali",
    description:
      "Experience beautiful valleys, mountain scenery and nature."
  }
];

function Destinations() {
  const [activeOverlay, setActiveOverlay] = useState(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("popular");
  const [favorites, setFavorites] = useState([]);
  const [showFavorites, setShowFavorites] = useState(false);

  const filteredDestinations = useMemo(() => {
    let results = destinationData.filter((destination) => {
      const matchesSearch =
        destination.name.toLowerCase().includes(search.toLowerCase()) ||
        destination.country.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "All" || destination.category === category;

      const matchesFavorite =
        !showFavorites || favorites.includes(destination.id);

      return matchesSearch && matchesCategory && matchesFavorite;
    });

    if (sort === "low") {
      results.sort((a, b) => a.price - b.price);
    } else if (sort === "high") {
      results.sort((a, b) => b.price - a.price);
    } else if (sort === "rating") {
      results.sort((a, b) => b.rating - a.rating);
    }

    return results;
  }, [search, category, sort, favorites, showFavorites]);

  const toggleFavorite = (id) => {
    setFavorites((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setSort("popular");
    setShowFavorites(false);
  };

  const formatPrice = (price) =>
    `₹${price.toLocaleString("en-IN")}`;

  return (
    <div className="destinations-page">

      {/* Page Heading */}
      <section className="destination-heading">
        <span className="page-eyebrow">
          DISCOVER NEW PLACES
        </span>

        <h1>
          Explore the <span>World.</span>
        </h1>

        <p>
          Find your next favourite destination and create
          memories that last a lifetime.
        </p>

        {/* Search */}
        <div className="destination-search">
          <Search size={20} />

          <input
            type="text"
            placeholder="Search destinations or countries..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {search && (
            <button
              className="search-clear"
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </section>

      {/* Statistics */}
      <section className="destination-stats">
        <div className="destination-stat-card">
          <Globe />
          <div>
            <strong>{destinationData.length}+</strong>
            <span>Destinations</span>
          </div>
        </div>

        <div className="destination-stat-card">
          <Compass />
          <div>
            <strong>3</strong>
            <span>Travel Categories</span>
          </div>
        </div>

        <div className="destination-stat-card">
          <Heart />
          <div>
            <strong>{favorites.length}</strong>
            <span>Your Favourites</span>
          </div>
        </div>
      </section>

      {/* Destination Listing */}
      <section className="destination-list-section">

        <div className="destination-section-top">
          <div>
            <span className="page-eyebrow">
              YOUR NEXT ADVENTURE
            </span>

            <h2>Popular Destinations</h2>

            <p className="destination-result-count">
              Showing {filteredDestinations.length} destinations
            </p>
          </div>

          <div className="destination-tools">

            <button
              className={`favorite-filter ${
                showFavorites ? "favorite-filter-active" : ""
              }`}
              onClick={() => setShowFavorites(!showFavorites)}
            >
              <Heart
                size={16}
                fill={showFavorites ? "currentColor" : "none"}
              />
              Favourites
            </button>

            <div className="destination-sort">
              <ArrowUpDown size={17} />

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sort destinations"
              >
                <option value="popular">Popular</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>

          </div>
        </div>

        {/* Category Filters */}
        <div className="destination-filter-area">

          <div className="destination-filters">
            {[
              { name: "All", icon: SlidersHorizontal },
              { name: "Beach", icon: Waves },
              { name: "Mountain", icon: Mountain },
              { name: "City", icon: Building2 }
            ].map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.name}
                  className={
                    category === item.name ? "filter-active" : ""
                  }
                  onClick={() => setCategory(item.name)}
                >
                  <Icon size={15} />
                  {item.name}
                </button>
              );
            })}
          </div>

          <button
            className="destination-reset"
            onClick={clearFilters}
          >
            <X size={15} />
            Clear Filters
          </button>

        </div>

        {/* Destination Cards */}
        <div className="destination-grid">

          {filteredDestinations.map((destination) => (

<article
  className={`destination-card ${
    activeOverlay === destination.id ? "show-overlay" : ""
  }`}
  key={destination.id}
  onClick={() =>
    setActiveOverlay(
      activeOverlay === destination.id ? null : destination.id
    )
  }
>
  <div className={`destination-image ${destination.imageClass}`}>

    <span className="destination-category">
      {destination.category}
    </span>

    <button
      className={`destination-favorite ${
        favorites.includes(destination.id) ? "is-favorite" : ""
      }`}
      onClick={(e) => {
        e.stopPropagation();
        toggleFavorite(destination.id);
      }}
    >
      <Heart
        size={19}
        fill={favorites.includes(destination.id) ? "currentColor" : "none"}
      />
    </button>

    {/* CLICK OVERLAY */}
    <div className="destination-click-overlay">

      <div className="overlay-content">
        <span className="overlay-label">DISCOVER DESTINATION</span>

        <h3>{destination.name}</h3>

        <p className="overlay-location">
          <MapPin size={16} />
          {destination.country}
        </p>

        <div className="overlay-rating">
          <Star size={17} fill="currentColor" />
          {Number(destination.rating).toFixed(1)} Rating
        </div>

        <div className="overlay-bottom">
          <div>
            <small>Starting from</small>
            <strong>{formatPrice(destination.price)}</strong>
          </div>

          <Link
            to={`/destination/${destination.id}`}
            className="overlay-explore"
            onClick={(e) => e.stopPropagation()}
          >
            Explore <ArrowRight size={18} />
          </Link>
        </div>
      </div>

    </div>

  </div>
</article>
            
           
          ))}

        </div>

        {/* Empty State */}
        {filteredDestinations.length === 0 && (
          <div className="destination-empty">
            <div className="destination-empty-icon">
              <Search size={30} />
            </div>

            <h3>No destinations found</h3>

            <p>
              Try another search, category or remove your
              favourite filter.
            </p>

            <button onClick={clearFilters}>
              Explore All Destinations
            </button>
          </div>
        )}

      </section>

      {/* Bottom CTA */}
      <section className="destination-cta">
        <div>
          <span>START YOUR JOURNEY</span>
          <h2>Your next adventure is waiting.</h2>
          <p>
            Discover amazing places and start planning
            your next unforgettable trip.
          </p>
        </div>

        <Link to="/itinerary-builder">
          Plan Your Trip
          <ArrowRight size={18} />
        </Link>
      </section>

    </div>
  );
}

export default Destinations;


import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import "./Destinations.css";

const destinationData = [
  {
    id: 1,
    name: "Bali",
    country: "Indonesia",
    category: "Beach",
    price: "₹28,999",
    days: "5 Days / 4 Nights",
    rating: "4.9",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=85",
    description: "Tropical escapes, peaceful temples and breathtaking beaches."
  },
  {
    id: 2,
    name: "Swiss Alps",
    country: "Switzerland",
    category: "Mountain",
    price: "₹89,999",
    days: "7 Days / 6 Nights",
    rating: "4.9",
    image: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=900&q=85",
    description: "Experience snow-covered mountains and beautiful alpine villages."
  },
  {
    id: 3,
    name: "Dubai",
    country: "UAE",
    category: "City",
    price: "₹39,999",
    days: "4 Days / 3 Nights",
    rating: "4.8",
    image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=900&q=85",
    description: "Discover luxury shopping, desert adventures and iconic skylines."
  },
  {
    id: 4,
    name: "Manali",
    country: "India",
    category: "Mountain",
    price: "₹14,999",
    days: "4 Days / 3 Nights",
    rating: "4.8",
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=900&q=85",
    description: "Enjoy mountain views, scenic valleys and unforgettable adventures."
  },
  {
    id: 5,
    name: "Maldives",
    country: "Maldives",
    category: "Beach",
    price: "₹54,999",
    days: "5 Days / 4 Nights",
    rating: "5.0",
    image: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=900&q=85",
    description: "Relax in crystal-clear waters and beautiful overwater villas."
  },
  {
    id: 6,
    name: "Paris",
    country: "France",
    category: "City",
    price: "₹74,999",
    days: "6 Days / 5 Nights",
    rating: "4.9",
    image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=900&q=85",
    description: "Explore romantic streets, famous landmarks and French culture."
  },
  {
    id: 7,
    name: "Goa",
    country: "India",
    category: "Beach",
    price: "₹11,999",
    days: "3 Days / 2 Nights",
    rating: "4.7",
    image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=85",
    description: "Enjoy sunny beaches, coastal food and relaxing sunsets."
  },
  {
    id: 8,
    name: "Kashmir",
    country: "India",
    category: "Mountain",
    price: "₹24,999",
    days: "5 Days / 4 Nights",
    rating: "4.9",
    image: "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=900&q=85",
    description: "Discover beautiful lakes, green valleys and mountain scenery."
  }
];

const categories = ["All", "Beach", "Mountain", "City"];

function Destinations() {
   
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredDestinations = useMemo(() => {
    return destinationData.filter((destination) => {
      const matchesCategory =
        activeCategory === "All" ||
        destination.category === activeCategory;

      const matchesSearch =
        destination.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        destination.country.toLowerCase().includes(searchTerm.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchTerm]);

  return (

    <>
  <Navbar />
    <main className="destinations-page">

      {/* Hero Section */}
      <section className="destination-hero">
        <div className="destination-hero-overlay"></div>

        <div className="destination-hero-content">
          <span className="destination-eyebrow">
            YOUR NEXT ADVENTURE AWAITS
          </span>

          <h1>
            Find your next
            <br />
            <span>beautiful escape.</span>
          </h1>

          <p>
            From peaceful beaches to breathtaking mountains,
            discover places that make every journey unforgettable.
          </p>

          <a href="#destination-list" className="hero-explore-btn">
            Explore Destinations <span>↗</span>
          </a>
        </div>

        <div className="hero-location-note">
          <span>✦</span> Discover. Travel. Remember.
        </div>
      </section>

      {/* Search and Filter */}
      <section className="destination-discover" id="destination-list">
        <div className="destination-section-heading">
          <div>
            <span className="section-label">EXPLORE THE WORLD</span>
            <h2>Where do you want to go?</h2>
            <p>Find the perfect destination for your next trip.</p>
          </div>

          <div className="destination-count">
            <strong>{filteredDestinations.length}</strong>
            <span>Places to explore</span>
          </div>
        </div>

        <div className="destination-controls">
          <div className="destination-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search city or country..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="destination-filters">
            {categories.map((category) => (
              <button
                key={category}
                className={
                  activeCategory === category ? "active" : ""
                }
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Destination Cards */}
        <div className="destination-grid">
          {filteredDestinations.length > 0 ? (
            filteredDestinations.map((destination) => (
              <article className="destination-card" key={destination.id}>
                <div className="destination-image">
                  <img
                    src={destination.image}
                    alt={destination.name}
                    loading="lazy"
                  />

                  <span className="destination-category">
                    {destination.category}
                  </span>

                  <span className="destination-rating">
                    ★ {destination.rating}
                  </span>
                </div>

                <div className="destination-card-content">
                  <div className="destination-country">
                    <span>⌖</span> {destination.country}
                  </div>

                  <h3>{destination.name}</h3>

                  <p>{destination.description}</p>

                  <div className="destination-card-details">
                    <span>◷ {destination.days}</span>
                  </div>

                  <div className="destination-card-bottom">
                    <div>
                      <small>Starting from</small>
                      <strong>{destination.price}</strong>
                    </div>

                    <Link
                      to={`/destination/${destination.id}`}
                      className="destination-arrow"
                      aria-label={`Explore ${destination.name}`}
                    >
                      ↗
                    </Link>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <div className="destination-empty">
              <span>✈</span>
              <h3>No destinations found</h3>
              <p>Try searching for another city or category.</p>
              <button
                onClick={() => {
                  setSearchTerm("");
                  setActiveCategory("All");
                }}
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Travel CTA */}
      <section className="destination-cta">
        <div>
          <span>MAKE YOUR NEXT MEMORY</span>
          <h2>The world is waiting for you.</h2>
          <p>Choose your destination and let your journey begin.</p>
        </div>

        <Link to="/tour-packages" className="destination-cta-btn">
          View Tour Packages <span>→</span>
        </Link>
      </section>

    </main>
    <Footer/>
    </>

  );
}

export default Destinations;

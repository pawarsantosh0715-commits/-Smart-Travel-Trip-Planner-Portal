
import React, { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import "./TourPackages.css";

const packages = [
  {
    id: 1,
    name: "Bali Paradise Escape",
    location: "Bali, Indonesia",
    category: "Beach",
    duration: "5 Days / 4 Nights",
    price: 24999,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=900",
    description: "Enjoy beautiful beaches, tropical nature and unforgettable sunsets."
  },
  {
    id: 2,
    name: "Swiss Alps Adventure",
    location: "Switzerland",
    category: "Mountain",
    duration: "7 Days / 6 Nights",
    price: 65999,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=900",
    description: "Explore snowy mountains, scenic villages and beautiful landscapes."
  },
  {
    id: 3,
    name: "Dubai Luxury Tour",
    location: "Dubai, UAE",
    category: "City",
    duration: "4 Days / 3 Nights",
    price: 32999,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=900",
    description: "Experience luxury shopping, desert safari and modern attractions."
  },
  {
    id: 4,
    name: "Manali Mountain Trip",
    location: "Manali, India",
    category: "Mountain",
    duration: "5 Days / 4 Nights",
    price: 14999,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=900",
    description: "Discover snow-covered mountains, valleys and peaceful nature."
  },
  {
    id: 5,
    name: "Maldives Romantic Stay",
    location: "Maldives",
    category: "Beach",
    duration: "4 Days / 3 Nights",
    price: 45999,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=900",
    description: "Relax in crystal-clear water and enjoy a beautiful island holiday."
  },
  {
    id: 6,
    name: "Paris City Experience",
    location: "Paris, France",
    category: "City",
    duration: "6 Days / 5 Nights",
    price: 54999,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=900",
    description: "Explore iconic landmarks, cafes and the romantic streets of Paris."
  }
];

function TourPackages() {
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");

  const filteredPackages = packages.filter((item) => {
    const matchesCategory =
      category === "All" || item.category === category;

    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.location.toLowerCase().includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <>
      <Navbar />

      <main className="tour-packages-page">

        {/* Hero Section */}
        <section className="packages-hero">
          <div className="packages-hero-overlay">
            <div className="container">
              <span className="packages-tag">TRAVEL • EXPLORE • REPEAT</span>
              <h1>Find Your Perfect <span>Tour Package</span></h1>
              <p>
                Discover amazing destinations and create unforgettable
                travel memories with us.
              </p>

              <div className="package-search">
                <input
                  type="text"
                  placeholder="Search destination or package..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <button type="button">Search Packages</button>
              </div>
            </div>
          </div>
        </section>

        {/* Packages Section */}
        <section className="packages-section container">

          <div className="packages-heading">
            <div>
              <span className="section-label">EXPLORE OUR COLLECTION</span>
              <h2>Popular Tour Packages</h2>
              <p>Choose your next destination and start your journey.</p>
            </div>
            <span className="package-count">
              {filteredPackages.length} Packages
            </span>
          </div>

          {/* Category Filter */}
          <div className="package-filters">
            {["All", "Beach", "Mountain", "City"].map((item) => (
              <button
                key={item}
                type="button"
                className={category === item ? "active" : ""}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          {/* Package Cards */}
          <div className="row g-4">
            {filteredPackages.length > 0 ? (
              filteredPackages.map((item) => (
                <div className="col-lg-4 col-md-6" key={item.id}>
                  <div className="tour-package-card">

                    <div className="package-image">
                      <img src={item.image} alt={item.name} />
                      <span className="package-category">
                        {item.category}
                      </span>
                      <span className="package-rating">
                        ★ {item.rating}
                      </span>
                    </div>

                    <div className="package-content">
                      <span className="package-location">
                        📍 {item.location}
                      </span>

                      <h3>{item.name}</h3>

                      <p>{item.description}</p>

                      <div className="package-duration">
                        <span>🕒 {item.duration}</span>
                        <span>🏨 Hotel Included</span>
                      </div>

                      <div className="package-bottom">
                        <div>
                          <small>Starting from</small>
                          <h4>₹{item.price.toLocaleString("en-IN")}</h4>
                          <small>Per person</small>
                        </div>

                        <Link
                          to={`/booking/${item.id}`}
                          className="package-book-btn"
                        >
                          Book Now →
                        </Link>
                      </div>
                    </div>

                  </div>
                </div>
              ))
            ) : (
              <div className="no-packages">
                <h3>No packages found</h3>
                <p>Try another destination or category.</p>
              </div>
            )}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="package-cta">
          <div className="container">
            <h2>Your Next Adventure Starts Here!</h2>
            <p>Explore new places and make memories that last forever.</p>
            <Link to="/destinations">Explore Destinations →</Link>
          </div>
        </section>

      </main>

      <Footer />
    </>
  );
}

export default TourPackages;

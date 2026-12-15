import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import "./Home.css";
import Navbar from "./Navbar";

function Home() {
  const [destination, setDestination] = useState("");
  const navigate = useNavigate();

  const popularDestinations = [
    { name: "Goa", image: "/home/goa.jpg" },
    { name: "Dubai", image: "/home/du1.jpg" },
    { name: "Manali", image: "/home/manali.jpg" },
    { name: "Bali", image: "/home/bali.webp" },
    { name: "Jaipur", image: "/home/kashmir.jpg" },
    { name: "Switzerland", image: "/home/swit.jpg" },
  ];

  const handleSearch = (e) => {
    e.preventDefault();
    const query = destination.trim();
    navigate(query ? `/explore?q=${encodeURIComponent(query)}` : "/explore");
  };

  return (
    <div className="home-page">
      <Navbar />

      {/* Hero Search Banner */}
      <section className="hero-banner">
        <div className="hero-content">
          <span className="hero-tag">EXPLORE THE WORLD</span>

          <h1>
            Discover Your Next
            <br />
            <span>Dream Destination</span>
          </h1>

          <p>
            Explore beautiful places, unforgettable experiences,
            and amazing travel packages.
          </p>

          <form className="destination-search" onSubmit={handleSearch}>
            <div className="search-input">
              <i className="bi bi-geo-alt"></i>

              <input
                type="text"
                placeholder="Where do you want to go?"
                aria-label="Search destinations"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
              />
            </div>

            <button type="submit">
              <i className="bi bi-search"></i> Search
            </button>
          </form>
        </div>
      </section>

      {/* Popular Destination Strip */}
      <section className="popular-section">
        <div className="popular-header">
          <div>
            <span className="section-tag">TOP DESTINATIONS</span>
            <h2>Popular Destinations</h2>
          </div>

          <Link to="/explore" className="view-all">
            View All <i className="bi bi-arrow-right"></i>
          </Link>
        </div>

        <div className="destination-strip">
          {popularDestinations.map((place) => (
            <div
              className="destination-card"
              key={place.name}
              role="button"
              tabIndex={0}
              onClick={() =>
                navigate(`/explore?q=${encodeURIComponent(place.name)}`)
              }
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  navigate(`/explore?q=${encodeURIComponent(place.name)}`);
                }
              }}
            >
              <img src={place.image} alt={place.name} />

              <div className="destination-overlay">
                <h3>{place.name}</h3>
                <span>Explore Destination</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Home;

import React, { useState } from "react";

import "./Home.css";
import Navbar from "./Navbar";

function Home() {
    <div className="home-page">


  {/* Hero Banner */}
  <section className="hero-banner">
    {/* Existing code */}
  </section>

  {/* Popular Destinations */}
  <section className="popular-section">
    {/* Existing code */}
  </section>
</div>
  const [destination, setDestination] = useState("");

  const popularDestinations = [
    { name: "Goa", image: "/home/goa.jpg" },
    { name: "Dubai", image: '/home/du1.jpg' },
    { name: "Manali", image: '/home/manali.jpg' },
    { name: "Bali", image: '/home/bali.webp' },
    { name: "Kashmir", image: '/home/kashmir.jpg' },
    { name: "Switzerland", image: "/home/swit.jpg" },
  ];

  const handleSearch = (e) => {
    e.preventDefault();

    if (destination.trim()) {
      window.location.href = `/explore?destination=${destination}`;
    }
  };

  return (
    <div className="home-page">
        <Navbar/>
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

          <a href="/explore" className="view-all">
            View All <i className="bi bi-arrow-right"></i>
          </a>
        </div>

        <div className="destination-strip">
          {popularDestinations.map((place, index) => (
            <div className="destination-card" key={index}>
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
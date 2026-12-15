import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import "./Home.css";
import Navbar from "./Navbar";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000";

const FALLBACK_DESTINATIONS = [
  { name: "Goa", image: "/home/goa.jpg" },
  { name: "Dubai", image: "/home/du1.jpg" },
  { name: "Manali", image: "/home/manali.jpg" },
  { name: "Bali", image: "/home/bali.webp" },
  { name: "Kashmir", image: "/home/kashmir.jpg" },
  { name: "Switzerland", image: "/home/swit.jpg" },
];

function Home() {
  const [destination, setDestination] = useState("");
  const [popularDestinations, setPopularDestinations] = useState(
    FALLBACK_DESTINATIONS
  );
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${API_BASE}/api/trips/popular?limit=6`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("Failed"))))
      .then((data) => {
        if (Array.isArray(data.trips) && data.trips.length > 0) {
          setPopularDestinations(
            data.trips.map((trip) => ({
              id: trip._id,
              name: trip.destination?.name || trip.title,
              image: trip.destination?.imageUrl || "/home/goa.jpg",
            }))
          );
        }
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setPopularDestinations(FALLBACK_DESTINATIONS);
        }
      });

    return () => controller.abort();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const query = destination.trim();
    if (query) {
      navigate(`/packages?search=${encodeURIComponent(query)}`);
    } else {
      navigate("/packages");
    }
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

          <Link to="/packages" className="view-all">
            View All <i className="bi bi-arrow-right"></i>
          </Link>
        </div>

        <div className="destination-strip">
          {popularDestinations.map((place, index) => (
            <div
              className="destination-card"
              key={place.id || index}
              onClick={() =>
                navigate(`/packages?search=${encodeURIComponent(place.name)}`)
              }
              style={{ cursor: "pointer" }}
            >
              <img src={place.image} alt={place.name} />

              <div className="destination-overlay">
                <h3>{place.name}</h3>
                <span>Explore Destination</span>
              </div>
            </div>
          ))
          }
        </div >
      </section >
    </div >
  );
}

export default Home;

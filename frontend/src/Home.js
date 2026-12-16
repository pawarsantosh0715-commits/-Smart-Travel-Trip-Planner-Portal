
import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import "./Home.css";

const API_URL = "http://localhost:5000/api/trips";

const FALLBACK_DESTINATIONS = [
  { name: "Goa", country: "India", image: "/home/goa.jpg" },
  { name: "Dubai", country: "UAE", image: "/home/dubai.avif" },
  { name: "Manali", country: "India", image: "/home/manali.jpg" },
  { name: "Bali", country: "Indonesia", image: "/home/bali.jpg" },
  { name: "Kashmir", country: "India", image: "/home/kashmir.jpg" },
  { name: "Switzerland", country: "Europe", image: "/home/switzerland.jpg" },
];

function Home() {
  const navigate = useNavigate();

  const [location, setLocation] = useState("");
  const [travelDate, setTravelDate] = useState("");
  const [travellers, setTravellers] = useState("2");

  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchApplied, setSearchApplied] = useState(false);

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Unable to load trips.");
        }

        const data = await response.json();

        const tripList = Array.isArray(data)
          ? data
          : data.trips || data.data || [];

        setTrips(tripList);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchTrips();
  }, []);

  const filteredTrips = useMemo(() => {
    if (!searchApplied || !location.trim()) {
      return trips;
    }

    return trips.filter((trip) => {
      const destination =
        trip.destination?.name ||
        trip.destination ||
        trip.location ||
        trip.title ||
        "";

      return String(destination)
        .toLowerCase()
        .includes(location.trim().toLowerCase());
    });
  }, [trips, location, searchApplied]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchApplied(true);

    const params = new URLSearchParams();

    if (location.trim()) params.set("location", location.trim());
    if (travelDate) params.set("date", travelDate);
    if (travellers) params.set("travellers", travellers);

    navigate(`/tour-packages?${params.toString()}`);
  };

  const clearSearch = () => {
    setLocation("");
    setTravelDate("");
    setTravellers("2");
    setSearchApplied(false);
  };

  const getTripName = (trip) =>
    trip.title ||
    trip.name ||
    trip.destination?.name ||
    trip.destination ||
    "Explore Destination";

  const getTripImage = (trip) =>
    trip.image ||
    trip.imageUrl ||
    trip.destination?.image ||
    "/home/dubai.avif";

  const getTripPrice = (trip) =>
    trip.price || trip.amount || trip.startingPrice || "Contact for price";

  const getTripDuration = (trip) =>
    trip.duration || trip.days || "Explore the destination";

  return (
    <>
      <Navbar />

      <main className="home-page">

        {/* HERO SECTION */}
        <section className="home-hero">
          <div className="hero-overlay">
            <div className="container hero-content">
              <span className="hero-tag">DISCOVER THE WORLD</span>

              <h1>
                Explore The World,
                <br />
                Create <span>Memories</span>
              </h1>

              <p>
                Discover beautiful destinations and plan your perfect
                journey with Smart Travel Trip Planner.
              </p>

              {/* SEARCH FORM */}
              <form className="hero-search-form" onSubmit={handleSearch}>
                <div className="search-field">
                  <label>Where to go?</label>
                  <input
                    type="text"
                    placeholder="Enter destination"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                </div>

                <div className="search-field">
                  <label>Travel Date</label>
                  <input
                    type="date"
                    value={travelDate}
                    min={new Date().toISOString().split("T")[0]}
                    onChange={(e) => setTravelDate(e.target.value)}
                  />
                </div>

                <div className="search-field">
                  <label>Travellers</label>
                  <select
                    value={travellers}
                    onChange={(e) => setTravellers(e.target.value)}
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((number) => (
                      <option key={number} value={number}>
                        {number} {number === 1 ? "Person" : "People"}
                      </option>
                    ))}
                  </select>
                </div>

                <button type="submit" className="search-btn">
                  Search Trips
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* INTRO SECTION */}
        <section className="home-intro container">
          <span className="section-label">START YOUR JOURNEY</span>
          <h2>Find Your Next Adventure</h2>
          <p>
            From peaceful beaches to beautiful mountains, discover
            destinations that make every journey special.
          </p>
        </section>

        {/* POPULAR DESTINATIONS */}
        <section className="destination-section container">
          <div className="section-heading">
            <div>
              <span className="section-label">POPULAR PLACES</span>
              <h2>Explore Popular Destinations</h2>
            </div>

            <Link to="/explore" className="view-all-link">
              View All Destinations →
            </Link>
          </div>

          <div className="destination-grid">
            {FALLBACK_DESTINATIONS.map((destination, index) => (
              <Link
                to={`/explore?destination=${encodeURIComponent(destination.name)}`}
                className="destination-card"
                key={index}
              >
                <img src={destination.image} alt={destination.name} />

                <div className="destination-info">
                  <h3>{destination.name}</h3>
                  <p>{destination.country}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* FEATURED TRIPS */}
        <section className="featured-section">
          <div className="container">
            <div className="section-heading">
              <div>
                <span className="section-label">CHOOSE YOUR EXPERIENCE</span>
                <h2>
                  {searchApplied ? "Search Results" : "Featured Tour Packages"}
                </h2>
              </div>

              <Link to="/tour-packages" className="view-all-link">
                View All Trips →
              </Link>
            </div>

            {loading && (
              <div className="home-message">
                <p>Loading amazing trips...</p>
              </div>
            )}

            {!loading && error && (
              <div className="home-message error-message">
                <p>{error}</p>
                <button onClick={() => window.location.reload()}>
                  Try Again
                </button>
              </div>
            )}

            {!loading && !error && filteredTrips.length === 0 && (
              <div className="home-message">
                <h3>No trips available</h3>
                <p>
                  {searchApplied
                    ? "No trips match your search. Try another destination."
                    : "New trips will be available soon."}
                </p>

                {searchApplied && (
                  <button onClick={clearSearch}>Clear Search</button>
                )}
              </div>
            )}

            {!loading && !error && filteredTrips.length > 0 && (
              <div className="trip-grid">
                {filteredTrips.slice(0, 6).map((trip, index) => (
                  <div className="trip-card" key={trip._id || trip.id || index}>
                    <div className="trip-image">
                      <img src={getTripImage(trip)} alt={getTripName(trip)} />
                      <span className="trip-badge">Popular</span>
                    </div>

                    <div className="trip-details">
                      <h3>{getTripName(trip)}</h3>

                      <p className="trip-duration">
                        {getTripDuration(trip)}
                      </p>

                      <div className="trip-card-bottom">
                        <div>
                          <small>Starting from</small>
                          <h4>₹{getTripPrice(trip)}</h4>
                        </div>

                        <Link
                          to={`/trip/${trip._id || trip.id}`}
                          className="trip-view-btn"
                        >
                          View Trip
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* WHY CHOOSE US */}
        <section className="why-section container">
          <div className="why-heading">
            <span className="section-label">WHY SMART TRAVEL?</span>
            <h2>Travel With Confidence</h2>
            <p>
              We make your travel planning simple, convenient and memorable.
            </p>
          </div>

          <div className="why-grid">
            <div className="why-card">
              <div className="why-icon">🌍</div>
              <h3>Best Destinations</h3>
              <p>Discover amazing destinations around the world.</p>
            </div>

            <div className="why-card">
              <div className="why-icon">💰</div>
              <h3>Affordable Packages</h3>
              <p>Find travel packages that suit your budget.</p>
            </div>

            <div className="why-card">
              <div className="why-icon">📅</div>
              <h3>Easy Planning</h3>
              <p>Plan your trip with a simple and user-friendly experience.</p>
            </div>

            <div className="why-card">
              <div className="why-icon">🤝</div>
              <h3>Travel Support</h3>
              <p>Get helpful information for a comfortable journey.</p>
            </div>
          </div>
        </section>

        {/* CALL TO ACTION */}
        <section className="home-cta">
          <div className="container cta-content">
            <h2>Your Next Adventure Starts Here!</h2>
            <p>
              Stop dreaming about your next trip. Start planning it today.
            </p>
            <Link to="/tour-packages" className="cta-btn">
              Explore Tour Packages
            </Link>
          </div>
        </section>

      </main>

      <Footer />
    </>
  );
}

export default Home;

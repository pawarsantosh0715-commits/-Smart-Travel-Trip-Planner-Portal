
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import "./Home.css";

const API_URL = "http://localhost:5000/api/trips";

const destinations = [
  {
    name: "Dubai",
    country: "United Arab Emirates",
    image: "/home/dubai.avif",
  },
  {
    name: "Goa",
    country: "India",
    image: "/home/goa.jpg",
  },
  {
    name: "Bali",
    country: "Indonesia",
    image: "/home/bali.jpg",
  },
  {
    name: "Switzerland",
    country: "Europe",
    image: "/home/switzerland.jpg",
  },
];

function getTripImage(trip) {
  return (
    trip.image ||
    trip.imageUrl ||
    trip.photo ||
    "/home/du1.jpg"
  );
}

function getTripName(trip) {
  return (
    trip.title ||
    trip.name ||
    trip.destination ||
    "Beautiful Trip"
  );
}

function getTripPrice(trip) {
  return trip.price ?? trip.amount ?? trip.totalPrice ?? 0;
}

function getTripDuration(trip) {
  return (
    trip.duration ||
    trip.days ||
    trip.durationDays ||
    "Flexible duration"
  );
}

function Home() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search states
  const [location, setLocation] = useState("");
  const [travelDate, setTravelDate] = useState("");
  const [travellers, setTravellers] = useState("2");

  const [searchApplied, setSearchApplied] = useState(false);

  // Fetch dynamic trip data
  useEffect(() => {
    const fetchTrips = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Unable to load trips from server.");
        }

        const data = await response.json();

        const tripList = Array.isArray(data)
          ? data
          : data.trips || data.packages || [];

        setTrips(tripList);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchTrips();
  }, []);

  // Search and filter trips
  const filteredTrips = useMemo(() => {
    if (!searchApplied) {
      return trips;
    }

    return trips.filter((trip) => {
      const tripName = getTripName(trip).toLowerCase();
      const tripLocation = (
        trip.location ||
        trip.destination ||
        trip.city ||
        trip.name ||
        ""
      ).toLowerCase();

      const searchLocation = location.trim().toLowerCase();

      const locationMatch =
        !searchLocation ||
        tripName.includes(searchLocation) ||
        tripLocation.includes(searchLocation);

      const tripDate =
        trip.travelDate ||
        trip.startDate ||
        trip.date ||
        "";

      const dateMatch =
        !travelDate ||
        !tripDate ||
        String(tripDate).slice(0, 10) === travelDate;

      const capacity =
        Number(
          trip.maxTravellers ||
          trip.capacity ||
          trip.maxPeople ||
          0
        );

      const peopleMatch =
        capacity === 0 ||
        capacity >= Number(travellers);

      return locationMatch && dateMatch && peopleMatch;
    });
  }, [trips, location, travelDate, travellers, searchApplied]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchApplied(true);

    document.getElementById("featured-trips")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  const clearSearch = () => {
    setLocation("");
    setTravelDate("");
    setTravellers("2");
    setSearchApplied(false);
  };

  return (
    <div className="home-page">

      {/* NAVBAR */}
      <Navbar />

      {/* HERO SECTION */}
      <section className="hero-section">

        <div className="hero-overlay"></div>

        <div className="container hero-content">

          <div className="hero-text">

            <span className="hero-tag">
              EXPLORE THE WORLD WITH US
            </span>

            <h1>
              Discover Your Next
              <br />
              <span>Beautiful Journey</span>
            </h1>

            <p>
              Explore amazing destinations, discover exciting
              travel experiences and create unforgettable memories
              with our travel planner.
            </p>

            <a href="#featured-trips" className="hero-btn">
              Explore Trips <span>→</span>
            </a>

          </div>

          {/* SEARCH FORM */}
          <div className="search-box">

            <div className="search-heading">
              <h4>Find Your Perfect Trip</h4>
              <p>Plan your next adventure in just a few clicks.</p>
            </div>

            <form onSubmit={handleSearch}>

              <div className="row g-3 align-items-end">

                <div className="col-lg-4 col-md-6">
                  <label>Where do you want to go?</label>

                  <div className="search-input">
                    <span>📍</span>
                    <input
                      type="text"
                      placeholder="Enter destination"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                    />
                  </div>
                </div>

                <div className="col-lg-3 col-md-6">
                  <label>Travel Date</label>

                  <div className="search-input">
                    <span>📅</span>
                    <input
                      type="date"
                      min={new Date().toISOString().split("T")[0]}
                      value={travelDate}
                      onChange={(e) => setTravelDate(e.target.value)}
                    />
                  </div>
                </div>

                <div className="col-lg-2 col-md-6">
                  <label>Travellers</label>

                  <div className="search-input">
                    <span>👥</span>
                    <select
                      value={travellers}
                      onChange={(e) => setTravellers(e.target.value)}
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? "Person" : "People"}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="col-lg-3 col-md-6">
                  <button type="submit" className="search-btn">
                    Search Trips →
                  </button>
                </div>

              </div>

            </form>

          </div>

        </div>
      </section>

      {/* INTRO SECTION */}
      <section className="intro-section container">

        <div className="intro-content">
          <span className="section-label">WELCOME TO SMART TRAVEL</span>

          <h2>
            Travel More. Worry Less.
            <br />
            <span>Explore More.</span>
          </h2>

          <p>
            Your journey begins here. Discover beautiful places,
            explore exciting tour packages and plan your perfect
            holiday with our easy-to-use travel planner.
          </p>
        </div>

        <div className="intro-stats row g-3">

          <div className="col-6 col-md-4">
            <div className="stat-card">
              <h3>Explore</h3>
              <p>Beautiful destinations</p>
            </div>
          </div>

          <div className="col-6 col-md-4">
            <div className="stat-card">
              <h3>Discover</h3>
              <p>Exciting experiences</p>
            </div>
          </div>

          <div className="col-12 col-md-4">
            <div className="stat-card">
              <h3>Enjoy</h3>
              <p>Memorable journeys</p>
            </div>
          </div>

        </div>

      </section>

      {/* POPULAR DESTINATIONS */}
      <section className="destination-section">

        <div className="container">

          <div className="section-heading">
            <div>
              <span className="section-label">EXPLORE THE WORLD</span>
              <h2>Popular Destinations</h2>
              <p>Discover some of the world's most beautiful places.</p>
            </div>

            <Link to="/explore" className="view-link">
              View All Destinations →
            </Link>
          </div>

          <div className="row g-4">

            {destinations.map((destination, index) => (
              <div className="col-6 col-lg-3" key={destination.name}>

                <Link
                  to={`/explore?destination=${encodeURIComponent(destination.name)}`}
                  className="destination-card"
                >

                  <img
                    src={destination.image}
                    alt={destination.name}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = "/home/du1.jpg";
                    }}
                  />

                  <div className="destination-overlay">
                    <span>Explore Destination</span>
                    <h3>{destination.name}</h3>
                    <p>{destination.country}</p>
                  </div>

                </Link>

              </div>
            ))}

          </div>

        </div>
      </section>

      {/* FEATURED TRIPS */}
      <section className="featured-section" id="featured-trips">

        <div className="container">

          <div className="section-heading">
            <div>
              <span className="section-label">CHOOSE YOUR EXPERIENCE</span>
              <h2>
                {searchApplied ? "Your Search Results" : "Featured Trips"}
              </h2>
              <p>
                Find your perfect getaway from our exciting travel packages.
              </p>
            </div>

            <Link to="/tour-packages" className="view-link">
              View All Trips →
            </Link>
          </div>

          {searchApplied && (
            <div className="search-summary">
              <span>
                Showing {filteredTrips.length} matching trips
              </span>

              <button onClick={clearSearch}>
                Clear Search ✕
              </button>
            </div>
          )}

          {/* LOADING */}
          {loading && (
            <div className="loading-box">
              <div className="spinner-border text-primary"></div>
              <p>Loading amazing trips...</p>
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="alert alert-warning text-center">
              <h5>Unable to load trips</h5>
              <p>{error}</p>
              <p>
                Please check whether your backend server is running
                on port 5000.
              </p>
            </div>
          )}

          {/* TRIP CARDS */}
          {!loading && !error && filteredTrips.length > 0 && (

            <div className="row g-4">

              {filteredTrips.map((trip, index) => {

                const id = trip._id || trip.id || trip.tripId;
                const price = getTripPrice(trip);

                return (
                  <div
                    className="col-md-6 col-lg-4"
                    key={id || index}
                  >

                    <div className="trip-card">

                      <div className="trip-image">

                        <img
                          src={getTripImage(trip)}
                          alt={getTripName(trip)}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.src = "/home/du1.jpg";
                          }}
                        />

                        <span className="trip-badge">
                          Featured
                        </span>

                      </div>

                      <div className="trip-content">

                        <div className="trip-location">
                          📍 {trip.location || trip.destination || "Explore India"}
                        </div>

                        <h3>{getTripName(trip)}</h3>

                        <p className="trip-description">
                          {trip.description ||
                            "Discover beautiful places and enjoy an unforgettable travel experience."}
                        </p>

                        <div className="trip-details">

                          <span>🕒 {getTripDuration(trip)}</span>

                          <span>
                            👥 {trip.maxTravellers || trip.capacity || "Flexible"} Travellers
                          </span>

                        </div>

                        <div className="trip-bottom">

                          <div className="trip-price">
                            <small>Starting from</small>
                            <h4>
                              ₹{Number(price).toLocaleString("en-IN")}
                            </h4>
                          </div>

                          <Link
                            to={id ? `/trip/${id}` : "/tour-packages"}
                            className="details-btn"
                          >
                            View Details →
                          </Link>

                        </div>

                      </div>

                    </div>

                  </div>
                );
              })}

            </div>
          )}

          {/* EMPTY STATE */}
          {!loading && !error && filteredTrips.length === 0 && (

            <div className="empty-box">

              <div className="empty-icon">✈️</div>

              <h3>
                {searchApplied
                  ? "No matching trips found"
                  : "No trips available right now"}
              </h3>

              <p>
                {searchApplied
                  ? "Try another destination or change your search details."
                  : "Please check back later for exciting travel packages."}
              </p>

              {searchApplied && (
                <button onClick={clearSearch} className="search-btn">
                  Show All Trips
                </button>
              )}

            </div>

          )}

        </div>

      </section>

      {/* WHY CHOOSE US */}
      <section className="why-section">

        <div className="container">

          <div className="text-center section-heading-center">
            <span className="section-label">WHY TRAVEL WITH US</span>
            <h2>Make Every Journey Special</h2>
            <p>
              We make your travel planning simple, comfortable and memorable.
            </p>
          </div>

          <div className="row g-4 mt-3">

            <div className="col-md-4">
              <div className="why-card">
                <div className="why-icon">🌍</div>
                <h4>Beautiful Destinations</h4>
                <p>
                  Discover amazing destinations and explore new places
                  around the world.
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="why-card">
                <div className="why-icon">💰</div>
                <h4>Affordable Packages</h4>
                <p>
                  Find travel experiences that suit your budget and
                  travel preferences.
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="why-card">
                <div className="why-icon">🎒</div>
                <h4>Easy Trip Planning</h4>
                <p>
                  Plan your journey with destination information,
                  trip details and simple booking access.
                </p>
              </div>
            </div>

          </div>

        </div>

      </section>

      {/* CALL TO ACTION */}
      <section className="cta-section">

        <div className="container text-center">

          <span>YOUR NEXT ADVENTURE STARTS HERE</span>

          <h2>
            Ready to Explore the World?
          </h2>

          <p>
            Start planning your next unforgettable journey today.
          </p>

          <Link to="/explore" className="cta-btn">
            Start Exploring →
          </Link>

        </div>

      </section>

      {/* FOOTER */}
      <Footer />

    </div>
  );
}

export default Home;


import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  MapPin,
  Calendar,
  Users,
  Wallet,
  Compass,
  Plane,
  Mountain,
  Waves,
  Heart,
  ArrowRight,
  Sparkles,
  Search,
  X
} from "lucide-react";
import "./Planner.css";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000";

const FALLBACK_DESTINATIONS = [
  { name: "Goa", country: "India", category: "Beach", price: 8999, days: 3 },
  { name: "Dubai", country: "UAE", category: "City", price: 24999, days: 5 },
  { name: "Manali", country: "India", category: "Mountain", price: 12999, days: 4 },
  { name: "Bali", country: "Indonesia", category: "Beach", price: 29999, days: 6 },
  { name: "Kashmir", country: "India", category: "Mountain", price: 15999, days: 5 },
  { name: "Switzerland", country: "Switzerland", category: "Adventure", price: 49999, days: 7 },
];

const DEST_CATEGORIES = ["All", "Beach", "Mountain", "City", "Adventure"];

const BUDGET_TIERS = [
  { label: "Pocket", range: "Under ₹10,000" },
  { label: "Standard", range: "₹10,000 - ₹25,000" },
  { label: "Comfort", range: "₹25,000 - ₹50,000" },
  { label: "Premium", range: "₹50,000 - ₹1,00,000" },
  { label: "Luxury", range: "Above ₹1,00,000" },
];

function Planner() {
  const [destinationOptions, setDestinationOptions] = useState(
    FALLBACK_DESTINATIONS
  );
  const [destSearch, setDestSearch] = useState("");
  const [destCategory, setDestCategory] = useState("All");
  const [formData, setFormData] = useState({
    destination: "",
    startDate: "",
    endDate: "",
    travelers: "2",
    budget: "",
    tripType: "Adventure"
  });

  const [message, setMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${API_BASE}/api/trips?limit=50`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("Failed"))))
      .then((data) => {
        const items = (data.trips || [])
          .filter((trip) => trip.destination?.name)
          .map((trip) => ({
            name: trip.destination.name,
            country: trip.destination.country || "",
            category: trip.destination.category || "Adventure",
            price: trip.pricePerPerson,
            days: trip.durationDays,
          }));
        if (items.length > 0) {
          const unique = [];
          const seen = new Set();
          for (const item of items) {
            if (!seen.has(item.name)) {
              seen.add(item.name);
              unique.push(item);
            }
          }
          setDestinationOptions(unique);
        }
      })
      .catch(() => {
        // Keep fallback destinations if backend is offline
      });

    return () => controller.abort();
  }, []);

  const filteredDestinations = destinationOptions.filter((item) => {
    const matchesCategory =
      destCategory === "All" ||
      item.category.toLowerCase() === destCategory.toLowerCase();
    const q = destSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.country.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return matchesCategory && matchesQuery;
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.destination || !formData.startDate ||
        !formData.endDate || !formData.budget) {
      setMessage("Please complete all required fields.");
      return;
    }

    if (formData.endDate < formData.startDate) {
      setMessage("Return date must be after departure date.");
      return;
    }

    setMessage("Your trip details are ready! Connect your planner API to generate your itinerary.");
    console.log("Trip Details:", formData);
  };

  const tripTypes = [
    { name: "Adventure", icon: <Mountain size={22} /> },
    { name: "Beach", icon: <Waves size={22} /> },
    { name: "Romantic", icon: <Heart size={22} /> },
    { name: "Relaxation", icon: <Compass size={22} /> }
  ];

  return (
    <div className="planner-page">

      {/* PAGE HEADER */}
      <section className="planner-header">
        <div className="planner-header-content">
          <span className="planner-tag">
            <Sparkles size={16} /> SMART TRIP PLANNER
          </span>

          <h1>
            Plan Your Next
            <span> Adventure</span>
          </h1>

          <p>
            Your journey, your choices. Create a travel plan that
            matches your dreams, preferences and budget.
          </p>
        </div>
      </section>

      {/* PLANNER FORM */}
      <section className="planner-main">

        <div className="planner-intro">
          <span>START YOUR JOURNEY</span>
          <h2>Let's Plan Your Trip</h2>
          <p>Enter your travel details to get started.</p>
        </div>

        <div className="planner-layout">

          <form className="planner-form" onSubmit={handleSubmit}>

            <div className="planner-form-heading">
              <div>
                <h3>Trip Information</h3>
                <p>Tell us about your dream destination.</p>
              </div>
              <Plane size={28} />
            </div>

            <div className="planner-field">
              <label>
                <MapPin size={17} /> Destination
              </label>

              <div className="dest-search-wrapper">
                <Search size={16} className="dest-search-icon" />
                <input
                  type="text"
                  className="dest-search-input"
                  placeholder="Search destination, country, or vibe (e.g. Goa, Bali)..."
                  value={destSearch}
                  onChange={(e) => {
                    setDestSearch(e.target.value);
                    setFormData((prev) => ({ ...prev, destination: e.target.value }));
                  }}
                />
                {destSearch && (
                  <button
                    type="button"
                    className="dest-clear-btn"
                    aria-label="Clear destination search"
                    onClick={() => {
                      setDestSearch("");
                      setFormData((prev) => ({ ...prev, destination: "" }));
                    }}
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              <div className="dest-filter-pills">
                {DEST_CATEGORIES.map((cat) => (
                  <button
                    type="button"
                    key={cat}
                    className={`dest-filter-pill ${destCategory === cat ? "active" : ""}`}
                    onClick={() => setDestCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="dest-options-grid">
                {filteredDestinations.length > 0 ? (
                  filteredDestinations.map((item) => {
                    const label =
                      item.country && item.country !== item.name
                        ? `${item.name}, ${item.country}`
                        : item.name;
                    const isSelected = formData.destination === label;
                    return (
                      <button
                        type="button"
                        key={item.name}
                        className={`dest-option-chip ${isSelected ? "selected" : ""}`}
                        onClick={() => {
                          setDestSearch(label);
                          setFormData((prev) => ({ ...prev, destination: label }));
                        }}
                      >
                        <span className="dest-chip-name">{label}</span>
                        <span className="dest-chip-meta">
                          {item.category} • {item.days}D
                        </span>
                      </button>
                    );
                  })
                ) : (
                  <span className="dest-empty-msg">
                    No matching destinations found.
                  </span>
                )}
              </div>
            </div>

            <div className="planner-grid">

              <div className="planner-field">
                <label>
                  <Calendar size={17} /> Departure Date
                </label>

                <input
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                  min={new Date().toISOString().split("T")[0]}
                  required
                />
              </div>

              <div className="planner-field">
                <label>
                  <Calendar size={17} /> Return Date
                </label>

                <input
                  type="date"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleChange}
                  min={formData.startDate || new Date().toISOString().split("T")[0]}
                  required
                />
              </div>

              <div className="planner-field">
                <label>
                  <Users size={17} /> Travellers
                </label>

                <select
                  name="travelers"
                  value={formData.travelers}
                  onChange={handleChange}
                >
                  <option value="1">1 Traveller</option>
                  <option value="2">2 Travellers</option>
                  <option value="3">3 Travellers</option>
                  <option value="4">4 Travellers</option>
                  <option value="5">5 Travellers</option>
                  <option value="6">6+ Travellers</option>
                </select>
              </div>

            </div>

            <div className="planner-field">
              <label>
                <Wallet size={17} /> Total Budget
              </label>

              <div className="budget-tier-grid">
                {BUDGET_TIERS.map((tier) => {
                  const isSelected = formData.budget === tier.range;
                  return (
                    <button
                      type="button"
                      key={tier.range}
                      className={`budget-tier-card ${isSelected ? "selected" : ""}`}
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, budget: tier.range }))
                      }
                    >
                      <span className="budget-tier-label">{tier.label}</span>
                      <span className="budget-tier-range">{tier.range}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="planner-field">
              <label>
                <Compass size={17} /> Choose Your Trip Type
              </label>

              <div className="trip-type-grid">
                {tripTypes.map((type) => (
                  <button
                    type="button"
                    key={type.name}
                    className={`trip-type-card ${
                      formData.tripType === type.name ? "selected" : ""
                    }`}
                    onClick={() =>
                      setFormData({
                        ...formData,
                        tripType: type.name
                      })
                    }
                  >
                    {type.icon}
                    <span>{type.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {message && (
              <p className="planner-message" role="status">
                {message}
              </p>
            )}

            <button type="submit" className="generate-plan-btn">
              Create My Trip Plan <ArrowRight size={19} />
            </button>

          </form>

          {/* SIDE INFORMATION */}
          <aside className="planner-side">

            <div className="planner-side-image">
              <img
                src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900"
                alt="Beautiful mountain travel destination"
              />
              <div className="side-image-overlay">
                <span>EXPLORE MORE</span>
                <h3>Make Every Journey Memorable</h3>
              </div>
            </div>

            <div className="planner-benefits">
              <h3>Why Plan With Us?</h3>

              <div className="benefit-item">
                <span><Compass size={19} /></span>
                <div>
                  <h4>Personalized Trips</h4>
                  <p>Plans based on your preferences.</p>
                </div>
              </div>

              <div className="benefit-item">
                <span><Wallet size={19} /></span>
                <div>
                  <h4>Budget Friendly</h4>
                  <p>Travel according to your budget.</p>
                </div>
              </div>

              <div className="benefit-item">
                <span><MapPin size={19} /></span>
                <div>
                  <h4>Discover Places</h4>
                  <p>Explore exciting destinations.</p>
                </div>
              </div>
            </div>

            <Link to="/destinations" className="planner-explore-link">
              Explore Destinations <ArrowRight size={17} />
            </Link>

          </aside>

        </div>
      </section>

    </div>
  );
}

export default Planner;

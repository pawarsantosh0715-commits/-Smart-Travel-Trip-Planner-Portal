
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

const API_BASE = (process.env.REACT_APP_API_URL || "").replace(/\/$/, "");
const SAVED_ITINERARIES_KEY = "saved_custom_itineraries";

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
  const [generating, setGenerating] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState(null);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setGeneratedPlan(null);

    if (!formData.destination || !formData.startDate ||
        !formData.endDate || !formData.budget) {
      setMessage("Please complete all required fields.");
      return;
    }

    if (formData.endDate < formData.startDate) {
      setMessage("Return date must be after departure date.");
      return;
    }

    setGenerating(true);
    try {
      const primaryQuery = formData.destination.split(",")[0].trim();
      const firstWord = primaryQuery.split(/\s+/)[0] || primaryQuery;

      const queryTrips = async (term) => {
        const res = await fetch(
          `${API_BASE}/api/trips/search?q=${encodeURIComponent(term)}&limit=5`
        );
        if (!res.ok) {
          throw new Error("Could not fetch packages for this destination.");
        }
        const data = await res.json();
        return data.trips || [];
      };

      let trips = await queryTrips(primaryQuery);
      if (trips.length === 0 && firstWord !== primaryQuery) {
        trips = await queryTrips(firstWord);
      }

      const matchedTrip = trips[0];

      if (!matchedTrip) {
        setMessage(
          `No packages found for "${formData.destination}". Try another destination or build a custom trip.`
        );
        return;
      }

      const [tripDetailRes, pricingRes] = await Promise.all([
        fetch(`${API_BASE}/api/trips/${matchedTrip._id}`),
        fetch(`${API_BASE}/api/pricing/calculate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            packageId: matchedTrip._id,
            numTravelers: Number(formData.travelers) || 1,
            travelDate: formData.startDate,
            hotelTier: formData.budget === "Luxury" ? "Luxury" : formData.budget === "Premium" ? "Deluxe" : "Standard",
          }),
        }),
      ]);

      const tripDetail = tripDetailRes.ok ? await tripDetailRes.json() : {};
      const pricingData = pricingRes.ok ? await pricingRes.json() : {};

      const tripObj = tripDetail.trip || matchedTrip;
      const daysList = (tripDetail.itineraries || []).map((d, idx) => ({
        id: d._id || `day-${Date.now()}-${idx + 1}`,
        dayNumber: d.dayNumber || idx + 1,
        activityTitle: d.activityTitle || `Day ${idx + 1} Exploration`,
        activityDescription: d.activityDescription || "",
        mealIncluded: d.mealIncluded || "Breakfast",
        stayLocation: d.stayLocation || formData.destination,
        estimatedCost: 0,
      }));

      const hotelTier =
        formData.budget === "Luxury"
          ? "Luxury"
          : formData.budget === "Premium"
            ? "Deluxe"
            : "Standard";

      // Persist plan so it appears in Profile Dashboard -> My Saved Trip Itineraries
      const planId = `plan-${Date.now()}`;
      const savedEntry = {
        id: planId,
        packageId: tripObj._id,
        destinationName: formData.destination,
        title: `${formData.destination} – ${formData.tripType} Plan`,
        travelers: Number(formData.travelers) || 2,
        hotelTier,
        cabAddon: false,
        startDate: formData.startDate,
        endDate: formData.endDate,
        days: daysList.length > 0 ? daysList : [
          {
            id: `day-${Date.now()}-1`,
            dayNumber: 1,
            activityTitle: `Arrival & ${formData.tripType} in ${formData.destination}`,
            activityDescription: "",
            mealIncluded: "Breakfast",
            stayLocation: formData.destination,
            estimatedCost: 0,
          },
        ],
        totalEstimated: pricingData?.pricing?.grandTotal ?? tripObj.pricePerPerson ?? 0,
        createdAt: new Date().toISOString(),
      };

      try {
        const existing = JSON.parse(localStorage.getItem(SAVED_ITINERARIES_KEY) || "[]");
        const nextList = [savedEntry, ...(Array.isArray(existing) ? existing : [])].slice(0, 20);
        localStorage.setItem(SAVED_ITINERARIES_KEY, JSON.stringify(nextList));
      } catch {
        // Ignore storage errors
      }

      // Also save to backend customitineraries collection
      fetch(`${API_BASE}/api/itineraries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId: tripObj._id,
          title: savedEntry.title,
          travelers: savedEntry.travelers,
          hotelTier: savedEntry.hotelTier,
          cabAddon: false,
          days: savedEntry.days,
        }),
      }).catch(() => {});

      setGeneratedPlan({
        planId,
        trip: tripObj,
        itineraries: tripDetail.itineraries || [],
        pricing: pricingData.pricing || null,
        availability: pricingData.availability || null,
      });
      setMessage("Trip plan saved to your Profile Dashboard!");
    } catch (err) {
      setMessage(err.message || "Failed to generate trip plan.");
    } finally {
      setGenerating(false);
    }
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
      <div className="planner-flight-layer" aria-hidden="true">
  <svg
    className="flight-path-svg"
    viewBox="0 0 1200 320"
    preserveAspectRatio="none"
  >
    <path
      d="M-60,250 C240,60 480,290 780,120 C960,20 1120,160 1280,55"
      fill="none"
      stroke="rgba(98, 230, 213, 0.28)"
      strokeWidth="2"
      strokeDasharray="8 10"
    />
  </svg>

  <span className="flying-plane">
    <Plane size={22} />
  </span>
</div>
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

            <button type="submit" className="generate-plan-btn" disabled={generating}>
              {generating ? "Generating Plan..." : "Create My Trip Plan"}{" "}
              <ArrowRight size={19} />
            </button>

            {generatedPlan && (
              <div
                style={{
                  marginTop: "20px",
                  padding: "20px",
                  borderRadius: "14px",
                  border: "1px solid rgba(14, 170, 154, 0.25)",
                  background: "rgba(14, 170, 154, 0.06)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                  <div>
                    <small style={{ color: "#0d9488", fontWeight: 700 }}>
                      RECOMMENDED PACKAGE · {generatedPlan.trip.durationDays} DAYS
                    </small>
                    <h3 style={{ margin: "4px 0" }}>{generatedPlan.trip.title}</h3>
                  </div>
                  {generatedPlan.pricing && (
                    <div style={{ textAlign: "right" }}>
                      <small>Estimated Total (incl. GST)</small>
                      <div style={{ fontSize: "1.25rem", fontWeight: 800, color: "#0d9488" }}>
                        ₹{Number(generatedPlan.pricing.grandTotal || 0).toLocaleString("en-IN")}
                      </div>
                    </div>
                  )}
                </div>

                {generatedPlan.itineraries.length > 0 && (
                  <div style={{ marginTop: "14px", display: "grid", gap: "8px" }}>
                    {generatedPlan.itineraries.map((day) => (
                      <div
                        key={day._id || day.dayNumber}
                        style={{
                          padding: "10px 12px",
                          borderRadius: "10px",
                          background: "rgba(255,255,255,0.7)",
                          fontSize: "0.88rem",
                        }}
                      >
                        <strong>Day {day.dayNumber}: {day.activityTitle}</strong>
                        <div style={{ opacity: 0.75, fontSize: "0.8rem" }}>
                          Meals: {day.mealIncluded || "Breakfast"} · Stay: {day.stayLocation || formData.destination}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div style={{ display: "flex", gap: "10px", marginTop: "16px", flexWrap: "wrap" }}>
                  <Link
                    to={`/booking/${generatedPlan.trip._id}`}
                    className="generate-plan-btn"
                    style={{ textDecoration: "none", flex: 1, justifyContent: "center" }}
                  >
                    Book This Trip <ArrowRight size={17} />
                  </Link>
                  <Link
                    to={`/itinerary-builder?planId=${encodeURIComponent(generatedPlan.planId)}`}
                    className="planner-explore-link"
                    style={{ margin: 0 }}
                  >
                    Customize Itinerary
                  </Link>
                </div>
              </div>
            )}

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

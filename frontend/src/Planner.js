
import React, { useState } from "react";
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
  Sparkles
} from "lucide-react";
import "./Planner.css";

function Planner() {
  const [formData, setFormData] = useState({
    destination: "",
    startDate: "",
    endDate: "",
    travelers: "2",
    budget: "",
    tripType: "Adventure"
  });

  const [message, setMessage] = useState("");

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

              <input
                type="text"
                name="destination"
                placeholder="Where do you want to go?"
                value={formData.destination}
                onChange={handleChange}
                required
              />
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

              <div className="planner-field">
                <label>
                  <Wallet size={17} /> Total Budget
                </label>

                <select
                  name="budget"
                  value={formData.budget}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Budget</option>
                  <option value="Under ₹10,000">Under ₹10,000</option>
                  <option value="₹10,000 - ₹25,000">₹10,000 - ₹25,000</option>
                  <option value="₹25,000 - ₹50,000">₹25,000 - ₹50,000</option>
                  <option value="₹50,000 - ₹1,00,000">₹50,000 - ₹1,00,000</option>
                  <option value="Above ₹1,00,000">Above ₹1,00,000</option>
                </select>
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

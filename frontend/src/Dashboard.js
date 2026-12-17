import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Calendar, LogOut, MapPin, PlusCircle, Shield, Trash2 } from "lucide-react";
import { useAuth } from "./context/AuthContext";
import "./Dashboard.css";

const STORAGE_KEY = "saved_custom_itineraries";

function loadSavedItineraries() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function Dashboard() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [savedTrips, setSavedTrips] = useState(() => loadSavedItineraries());

  const handleDeleteTrip = (id) => {
    const updated = savedTrips.filter((t) => t.id !== id);
    setSavedTrips(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        <div className="dashboard-header-card">
          <div>
            <span className="dashboard-badge">
              {user?.role === "admin" ? "ADMIN ACCOUNT" : "TRAVELER DASHBOARD"}
            </span>
            <h1>Welcome back, {user?.fullName || "Traveler"}</h1>
            <p>{user?.email}</p>
          </div>

          <div className="dashboard-actions">
            <Link to="/itinerary-builder" className="dashboard-primary-btn">
              <PlusCircle size={17} /> Plan New Trip
            </Link>
            {isAdmin && (
              <Link to="/admin" className="dashboard-secondary-btn">
                <Shield size={17} /> Admin Console
              </Link>
            )}
            <button
              type="button"
              className="dashboard-logout-btn"
              onClick={handleLogout}
            >
              <LogOut size={17} /> Logout
            </button>
          </div>
        </div>

        <div className="dashboard-grid">
          <div className="dashboard-stat-card">
            <span>Saved Itineraries</span>
            <strong>{savedTrips.length}</strong>
          </div>
          <div className="dashboard-stat-card">
            <span>Account Role</span>
            <strong style={{ textTransform: "capitalize" }}>{user?.role}</strong>
          </div>
          <div className="dashboard-stat-card">
            <span>Session Status</span>
            <strong>Active (JWT)</strong>
          </div>
        </div>

        <div className="dashboard-card">
          <div className="dashboard-section-head">
            <h2>My Saved Trip Itineraries</h2>
            <Link to="/destinations" className="dashboard-link">
              Explore Destinations →
            </Link>
          </div>

          {savedTrips.length === 0 ? (
            <div className="dashboard-empty">
              <MapPin size={32} />
              <h3>No saved trips yet</h3>
              <p>
                Build a custom day-by-day trip in the Itinerary Builder to see it
                listed here.
              </p>
              <Link to="/itinerary-builder" className="dashboard-primary-btn">
                Open Itinerary Builder
              </Link>
            </div>
          ) : (
            <div className="saved-trips-list">
              {savedTrips.map((trip) => (
                <div className="saved-trip-row" key={trip.id}>
                  <div>
                    <h3>{trip.title}</h3>
                    <p>
                      <Calendar size={14} /> {trip.days?.length || 0} Days ·{" "}
                      {trip.travelers || 1} Travelers · Hotel: {trip.hotelTier}
                      {trip.cabAddon ? " · Private Cab" : ""}
                    </p>
                  </div>

                  <div className="saved-trip-right">
                    <strong>
                      ${(trip.breakdown?.grandTotal || 0).toLocaleString("en-US")}
                    </strong>
                    <button
                      type="button"
                      className="trip-delete-btn"
                      onClick={() => handleDeleteTrip(trip.id)}
                      aria-label={`Delete ${trip.title}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;

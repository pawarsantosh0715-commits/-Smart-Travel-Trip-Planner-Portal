import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Calendar, CreditCard, LogOut, MapPin, PlusCircle, Shield, Trash2 } from "lucide-react";
import { useAuth } from "./context/AuthContext";
import { cancelBooking, fetchMyBookings, payBooking } from "./api/bookingsApi";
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
  const { user, token, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [savedTrips, setSavedTrips] = useState(() => loadSavedItineraries());
  const [liveBookings, setLiveBookings] = useState([]);
  const [bookingSummary, setBookingSummary] = useState({ total: 0, upcoming: 0, past: 0 });
  const [bookingTab, setBookingTab] = useState("all");
  const [payingId, setPayingId] = useState("");
  const [cancellingId, setCancellingId] = useState("");
  const [payNotice, setPayNotice] = useState("");

  const loadBookings = useCallback(async () => {
    if (!token) return;
    try {
      const data = await fetchMyBookings(token, bookingTab);
      setLiveBookings(Array.isArray(data.bookings) ? data.bookings : []);
      if (data.summary) {
        setBookingSummary(data.summary);
      }
    } catch {
      // Keep existing list on transient poll failure
    }
  }, [token, bookingTab]);

  useEffect(() => {
    loadBookings();
    const timer = setInterval(loadBookings, 5000);
    return () => clearInterval(timer);
  }, [loadBookings]);

  const handlePayNow = async (booking) => {
    setPayingId(booking._id);
    setPayNotice("");
    try {
      await payBooking(booking.bookingReference || booking._id, token);
      setPayNotice(`Payment successful for ${booking.bookingReference}!`);
      await loadBookings();
    } catch (err) {
      setPayNotice(err.message || "Payment failed");
    } finally {
      setPayingId("");
    }
  };

  const handleCancelBooking = async (booking) => {
    const refOrId = booking.bookingReference || booking._id;
    setCancellingId(refOrId);
    setPayNotice("");
    try {
      await cancelBooking(refOrId, token);
      setPayNotice(`Booking ${booking.bookingReference} cancelled.`);
      await loadBookings();
    } catch (err) {
      setPayNotice(err.message || "Cancellation failed");
    } finally {
      setCancellingId("");
    }
  };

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
            <span>My Bookings</span>
            <strong>{liveBookings.length}</strong>
          </div>
          <div className="dashboard-stat-card">
            <span>Saved Itineraries</span>
            <strong>{savedTrips.length}</strong>
          </div>
          <div className="dashboard-stat-card">
            <span>Account Role</span>
            <strong style={{ textTransform: "capitalize" }}>{user?.role}</strong>
          </div>
        </div>

        {(bookingSummary.total > 0 || liveBookings.length > 0) && (
          <div className="dashboard-card">
            <div className="dashboard-section-head">
              <h2>My Bookings (Live Status)</h2>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                {[
                  { key: "all", label: `All (${bookingSummary.total || liveBookings.length})` },
                  { key: "upcoming", label: `Upcoming (${bookingSummary.upcoming})` },
                  { key: "past", label: `Past (${bookingSummary.past})` },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    className={
                      bookingTab === tab.key
                        ? "dashboard-primary-btn"
                        : "dashboard-secondary-btn"
                    }
                    style={{ padding: "6px 12px", fontSize: "13px" }}
                    onClick={() => setBookingTab(tab.key)}
                  >
                    {tab.label}
                  </button>
                ))}
                <Link to="/booking" className="dashboard-link">
                  New Booking →
                </Link>
              </div>
            </div>
            {payNotice && (
              <p style={{ color: "#0d9488", fontWeight: 600, marginBottom: "12px" }}>
                {payNotice}
              </p>
            )}
            <div className="saved-trips-list">
              {liveBookings.length === 0 ? (
                <p style={{ color: "#64748b", margin: "8px 0" }}>
                  No {bookingTab === "all" ? "" : `${bookingTab} `}bookings found.
                </p>
              ) : (
                liveBookings.map((b) => {
                  const refOrId = b.bookingReference || b._id;
                  return (
                    <div className="saved-trip-row" key={b._id || b.bookingReference}>
                      <div>
                        <span className="dashboard-badge" style={{ marginBottom: "6px" }}>
                          REF: {b.bookingReference} · {b.bookingStatus}
                        </span>
                        <h3>{b.package?.title || "Tour Package"}</h3>
                        <p>
                          <Calendar size={14} />{" "}
                          {b.travelDate
                            ? new Date(b.travelDate).toLocaleDateString("en-IN")
                            : "-"}{" "}
                          · {b.numTravelers} Travelers · {b.hotelTier}
                          {b.cabAddon ? " · Private Cab" : ""}
                        </p>
                      </div>
                      <div className="saved-trip-right" style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                        <strong>
                          ₹{Number(b.totalAmount || 0).toLocaleString("en-IN")}
                        </strong>
                        {b.bookingStatus === "Pending" && (
                          <span className="dashboard-badge" style={{ background: "#fef3c7", color: "#b45309" }}>
                            Awaiting Admin Confirm
                          </span>
                        )}
                        {b.bookingStatus === "Confirmed" && b.paymentStatus !== "Paid" && (
                          <button
                            type="button"
                            className="dashboard-primary-btn"
                            disabled={payingId === b._id}
                            onClick={() => handlePayNow(b)}
                          >
                            <CreditCard size={15} />{" "}
                            {payingId === b._id ? "Processing..." : "Pay Now"}
                          </button>
                        )}
                        {b.paymentStatus === "Paid" && (
                          <span className="dashboard-badge" style={{ background: "#d1fae5", color: "#047857" }}>
                            Paid
                          </span>
                        )}
                        {b.paymentStatus === "Refunded" && (
                          <span className="dashboard-badge" style={{ background: "#e0f2fe", color: "#0369a1" }}>
                            Refunded
                          </span>
                        )}
                        {b.bookingStatus !== "Cancelled" && (
                          <button
                            type="button"
                            className="dashboard-logout-btn"
                            style={{ padding: "6px 12px", fontSize: "13px" }}
                            disabled={cancellingId === refOrId}
                            onClick={() => handleCancelBooking(b)}
                          >
                            {cancellingId === refOrId ? "Cancelling..." : "Cancel"}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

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
                <div
                  className="saved-trip-row"
                  key={trip.id}
                  onClick={() =>
                    navigate(`/itinerary-builder?planId=${encodeURIComponent(trip.id)}`)
                  }
                  style={{ cursor: "pointer" }}
                  title="Click to open in Itinerary Builder"
                >
                  <div>
                    <h3>{trip.title}</h3>
                    <p>
                      <Calendar size={14} /> {trip.days?.length || 0} Days ·{" "}
                      {trip.travelers || 1} Travelers · Hotel: {trip.hotelTier}
                      {trip.cabAddon ? " · Private Cab" : ""}
                    </p>
                  </div>

                  <div
                    className="saved-trip-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <strong>
                      ₹{Number(trip.totalEstimated ?? trip.breakdown?.grandTotal ?? 0).toLocaleString("en-IN")}
                    </strong>
                    <button
                      type="button"
                      className="dashboard-secondary-btn"
                      onClick={() =>
                        navigate(`/itinerary-builder?planId=${encodeURIComponent(trip.id)}`)
                      }
                    >
                      Open Builder →
                    </button>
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

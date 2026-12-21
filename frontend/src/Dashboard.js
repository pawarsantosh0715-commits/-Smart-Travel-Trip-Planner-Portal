import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Calendar,
  CreditCard,
  LogOut,
  MapPin,
  PlusCircle,
  Shield,
  Trash2,
  XCircle,
} from "lucide-react";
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

function isPastDate(travelDate) {
  if (!travelDate) return false;
  const tripDate = new Date(travelDate);
  if (Number.isNaN(tripDate.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return tripDate < today;
}

function Dashboard() {
  const { user, token, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [savedTrips, setSavedTrips] = useState(() => loadSavedItineraries());
  const [liveBookings, setLiveBookings] = useState([]);
  const [tripFilter, setTripFilter] = useState("all");
  const [payingId, setPayingId] = useState("");
  const [cancellingId, setCancellingId] = useState("");
  const [actionNotice, setActionNotice] = useState({ type: "", text: "" });

  const loadBookings = useCallback(async () => {
    if (!token) return;
    try {
      const data = await fetchMyBookings(token);
      setLiveBookings(Array.isArray(data.bookings) ? data.bookings : []);
    } catch {
      // Keep existing list on transient poll failure
    }
  }, [token]);

  useEffect(() => {
    loadBookings();
    const timer = setInterval(loadBookings, 5000);
    return () => clearInterval(timer);
  }, [loadBookings]);

  const upcomingBookings = useMemo(
    () =>
      liveBookings.filter(
        (b) => b.bookingStatus !== "Cancelled" && !isPastDate(b.travelDate)
      ),
    [liveBookings]
  );

  const pastOrCancelledBookings = useMemo(
    () =>
      liveBookings.filter(
        (b) => b.bookingStatus === "Cancelled" || isPastDate(b.travelDate)
      ),
    [liveBookings]
  );

  const displayedBookings = useMemo(() => {
    if (tripFilter === "upcoming") return upcomingBookings;
    if (tripFilter === "past") return pastOrCancelledBookings;
    return liveBookings;
  }, [tripFilter, liveBookings, upcomingBookings, pastOrCancelledBookings]);

  const handlePayNow = async (booking) => {
    setPayingId(booking._id);
    setActionNotice({ type: "", text: "" });
    try {
      await payBooking(booking.bookingReference || booking._id, token);
      setActionNotice({
        type: "success",
        text: `Payment successful for ${booking.bookingReference}!`,
      });
      await loadBookings();
    } catch (err) {
      setActionNotice({
        type: "error",
        text: err.message || "Payment failed",
      });
    } finally {
      setPayingId("");
    }
  };

  const handleCancelTrip = async (booking) => {
    const idKey = booking.bookingReference || booking._id;
    setCancellingId(idKey);
    setActionNotice({ type: "", text: "" });
    try {
      await cancelBooking(idKey, token);
      setActionNotice({
        type: "success",
        text: `Booking ${booking.bookingReference} has been cancelled.`,
      });
      await loadBookings();
    } catch (err) {
      setActionNotice({
        type: "error",
        text: err.message || "Could not cancel booking",
      });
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
            <span>Upcoming Trips</span>
            <strong>{upcomingBookings.length}</strong>
          </div>
          <div className="dashboard-stat-card">
            <span>Past / Cancelled</span>
            <strong>{pastOrCancelledBookings.length}</strong>
          </div>
          <div className="dashboard-stat-card">
            <span>Saved Itineraries</span>
            <strong>{savedTrips.length}</strong>
          </div>
        </div>

        {/* Day 7: My Trips (Upcoming & Past with Status Badges + One-Click Cancel) */}
        <div className="dashboard-card">
          <div className="dashboard-section-head">
            <div>
              <h2>My Trips</h2>
              <p className="dashboard-subtitle">
                Manage upcoming journeys, view past trips, or cancel with one click.
              </p>
            </div>
            <Link to="/booking" className="dashboard-link">
              + Book New Trip
            </Link>
          </div>

          <div className="trip-filter-tabs" role="tablist" aria-label="Filter trips">
            <button
              type="button"
              role="tab"
              aria-selected={tripFilter === "all"}
              className={`trip-tab-btn${tripFilter === "all" ? " active" : ""}`}
              onClick={() => setTripFilter("all")}
            >
              All Trips ({liveBookings.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tripFilter === "upcoming"}
              className={`trip-tab-btn${tripFilter === "upcoming" ? " active" : ""}`}
              onClick={() => setTripFilter("upcoming")}
            >
              Upcoming ({upcomingBookings.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tripFilter === "past"}
              className={`trip-tab-btn${tripFilter === "past" ? " active" : ""}`}
              onClick={() => setTripFilter("past")}
            >
              Past &amp; Cancelled ({pastOrCancelledBookings.length})
            </button>
          </div>

          {actionNotice.text && (
            <div
              role="status"
              className={`dashboard-notice ${actionNotice.type || "success"}`}
            >
              {actionNotice.text}
            </div>
          )}

          {displayedBookings.length === 0 ? (
            <div className="dashboard-empty">
              <MapPin size={32} />
              <h3>
                {tripFilter === "upcoming"
                  ? "No upcoming trips"
                  : tripFilter === "past"
                    ? "No past or cancelled trips"
                    : "No booked trips yet"}
              </h3>
              <p>
                Explore our tour packages and confirm your next adventure in
                seconds.
              </p>
              <Link to="/booking" className="dashboard-primary-btn">
                Book a Trip
              </Link>
            </div>
          ) : (
            <div className="saved-trips-list">
              {displayedBookings.map((b) => {
                const past = isPastDate(b.travelDate);
                const isCancelled = b.bookingStatus === "Cancelled";
                const canCancel = !isCancelled && !past;
                const cancelKey = b.bookingReference || b._id;

                return (
                  <div className="saved-trip-row" key={b._id || b.bookingReference}>
                    <div>
                      <div className="trip-badges-row">
                        <span className="dashboard-badge">
                          REF: {b.bookingReference}
                        </span>
                        <span
                          className={`status-badge status-${(
                            b.bookingStatus || "pending"
                          ).toLowerCase()}`}
                        >
                          {b.bookingStatus}
                        </span>
                        {!isCancelled && (
                          <span
                            className={`status-badge ${past ? "status-completed" : "status-upcoming"
                              }`}
                          >
                            {past ? "Past Trip" : "Upcoming"}
                          </span>
                        )}
                        <span
                          className={`status-badge payment-${(
                            b.paymentStatus || "unpaid"
                          ).toLowerCase()}`}
                        >
                          {b.paymentStatus || "Unpaid"}
                        </span>
                      </div>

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

                    <div className="saved-trip-right">
                      <strong>
                        ₹{Number(b.totalAmount || 0).toLocaleString("en-IN")}
                      </strong>

                      {b.bookingStatus === "Confirmed" &&
                        b.paymentStatus !== "Paid" && (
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

                      {canCancel && (
                        <button
                          type="button"
                          className="trip-cancel-btn"
                          disabled={cancellingId === cancelKey}
                          onClick={() => handleCancelTrip(b)}
                        >
                          <XCircle size={15} />{" "}
                          {cancellingId === cancelKey
                            ? "Cancelling..."
                            : "Cancel Trip"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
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
              <h3>No saved itineraries yet</h3>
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
                    navigate(
                      `/itinerary-builder?planId=${encodeURIComponent(trip.id)}`
                    )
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
                      ₹
                      {Number(
                        trip.totalEstimated ?? trip.breakdown?.grandTotal ?? 0
                      ).toLocaleString("en-IN")}
                    </strong>
                    <button
                      type="button"
                      className="dashboard-secondary-btn"
                      onClick={() =>
                        navigate(
                          `/itinerary-builder?planId=${encodeURIComponent(
                            trip.id
                          )}`
                        )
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

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Calendar,
  Camera,
  Check,
  Compass,
  CreditCard,
  Edit3,
  History,
  LogOut,
  MapPin,
  Phone,
  PlusCircle,
  Shield,
  Trash2,
  Upload,
  User as UserIcon,
  X,
  XCircle,
} from "lucide-react";
import { useAuth } from "./context/AuthContext";
import { cancelBooking, fetchMyBookings } from "./api/bookingsApi";
import "./Dashboard.css";

const STORAGE_KEY = "saved_custom_itineraries";
const CANCEL_REASONS = [
  "Change of travel plans",
  "Found a better alternative",
  "Medical or personal emergency",
  "Weather or travel advisory",
  "Booked by mistake",
  "Other",
];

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

function getInitials(name) {
  if (!name) return "U";
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatInr(amount) {
  return `₹${Math.round(Number(amount || 0)).toLocaleString("en-IN")}`;
}

function resizeImageToDataUrl(file, maxSize = 256) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read selected image"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file"));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
}

function Dashboard() {
  const { user, token, isAdmin, logout, updateProfile } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [savedTrips, setSavedTrips] = useState(() => loadSavedItineraries());
  const [liveBookings, setLiveBookings] = useState([]);
  const [tripFilter, setTripFilter] = useState("all");
  const [cancellingId, setCancellingId] = useState("");
  const [actionNotice, setActionNotice] = useState({ type: "", text: "" });

  const [cancelModalBooking, setCancelModalBooking] = useState(null);
  const [cancelReasonOption, setCancelReasonOption] = useState(CANCEL_REASONS[0]);
  const [cancelReasonNote, setCancelReasonNote] = useState("");
  const [cancelModalError, setCancelModalError] = useState("");

  const [editOpen, setEditOpen] = useState(false);
  const [profileName, setProfileName] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [profileError, setProfileError] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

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

  const openEditProfile = () => {
    setProfileName(user?.fullName || "");
    setProfilePhone(user?.phone || "");
    setProfileImage(user?.profileImage || "");
    setProfileError("");
    setEditOpen(true);
  };

  const handleImageFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProfileError("");
    try {
      const dataUrl = await resizeImageToDataUrl(file, 256);
      setProfileImage(dataUrl);
    } catch (err) {
      setProfileError(err.message || "Failed to process image");
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const trimmedName = profileName.trim();
    if (trimmedName.length < 2) {
      setProfileError("Name must be at least 2 characters.");
      return;
    }

    setSavingProfile(true);
    setProfileError("");
    try {
      await updateProfile({
        fullName: trimmedName,
        phone: profilePhone.trim(),
        profileImage: profileImage.trim(),
      });
      setEditOpen(false);
      setActionNotice({
        type: "success",
        text: "Profile updated and saved to database.",
      });
    } catch (err) {
      setProfileError(err.message || "Could not save profile");
    } finally {
      setSavingProfile(false);
    }
  };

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

  const handlePayNow = (booking) => {
    const formattedDate = booking.travelDate
      ? new Date(booking.travelDate).toISOString().slice(0, 10)
      : "";
    navigate("/payment", {
      state: {
        bookingData: {
          _id: booking._id,
          bookingReference: booking.bookingReference,
          fullName: booking.travelers?.[0]?.fullName || user?.fullName || "",
          email: booking.contactEmail || user?.email || "",
          phone: booking.contactPhone || user?.phone || "",
          packageName: booking.package?.title || "Tour Package",
          destination:
            booking.package?.destination?.name ||
            booking.package?.title ||
            "Tour Package",
          travelDate: formattedDate,
          travellers: booking.numTravelers || 1,
          numTravelers: booking.numTravelers || 1,
          hotelTier: booking.hotelTier,
          cabAddon: booking.cabAddon,
          pricePerPerson:
            booking.package?.pricePerPerson ||
            Math.round(
              Number(booking.totalAmount || 0) /
                Math.max(1, Number(booking.numTravelers) || 1)
            ),
          totalPrice: booking.totalAmount || 0,
          specialRequests: booking.specialRequests || "",
        },
      },
    });
  };

  const openCancelModal = (booking) => {
    setCancelModalBooking(booking);
    setCancelReasonOption(CANCEL_REASONS[0]);
    setCancelReasonNote("");
    setCancelModalError("");
  };

  const closeCancelModal = () => {
    if (cancellingId) return;
    setCancelModalBooking(null);
    setCancelReasonNote("");
    setCancelModalError("");
  };

  const handleConfirmCancel = async (e) => {
    e.preventDefault();
    if (!cancelModalBooking) return;

    const note = cancelReasonNote.trim();
    if (cancelReasonOption === "Other" && !note) {
      setCancelModalError("Please write your cancellation reason.");
      return;
    }

    const finalReason = note
      ? `${cancelReasonOption}: ${note}`
      : cancelReasonOption;
    const idKey = cancelModalBooking.bookingReference || cancelModalBooking._id;
    const totalAmount = Number(cancelModalBooking.totalAmount || 0);
    const feeAmount = Math.round(totalAmount * 0.01);
    const refundAmount = Math.max(0, totalAmount - feeAmount);
    const wasPaid = cancelModalBooking.paymentStatus === "Paid";

    setCancellingId(idKey);
    setCancelModalError("");
    setActionNotice({ type: "", text: "" });
    try {
      await cancelBooking(idKey, token, { reason: finalReason });
      setActionNotice({
        type: "success",
        text: wasPaid
          ? `Booking ${cancelModalBooking.bookingReference} cancelled. Refund request for ${formatInr(
              refundAmount
            )} (after 1% cancellation fee) has been sent to Admin and will be refunded within 24 hours after confirmation.`
          : `Booking ${cancelModalBooking.bookingReference} cancelled.`,
      });
      setCancelModalBooking(null);
      setCancelReasonNote("");
      await loadBookings();
    } catch (err) {
      setCancelModalError(err.message || "Could not cancel booking");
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
        {/* Profile Header */}
        <section className="dashboard-hero">
          <div className="dashboard-identity">
            <button
              type="button"
              className="dashboard-avatar-btn"
              onClick={openEditProfile}
              title="Change profile photo"
              aria-label="Edit profile photo"
            >
              {user?.profileImage ? (
                <img
                  src={user.profileImage}
                  alt={user.fullName || "Traveler"}
                  className="dashboard-avatar-img"
                />
              ) : (
                <span className="dashboard-avatar-initials">
                  {getInitials(user?.fullName)}
                </span>
              )}
              <span className="dashboard-avatar-edit">
                <Camera size={13} />
              </span>
            </button>

            <div className="dashboard-identity-meta">
              <div className="dashboard-role-line">
                <span className="dashboard-role-pill">
                  {user?.role === "admin" ? "Admin Account" : "Traveler Account"}
                </span>
              </div>
              <h1>{user?.fullName || "Traveler"}</h1>
              <div className="dashboard-contact-row">
                <span>{user?.email}</span>
                {user?.phone && (
                  <span className="dashboard-phone-chip">
                    <Phone size={12} /> {user.phone}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="dashboard-actions">
            <button
              type="button"
              className="dashboard-secondary-btn"
              onClick={openEditProfile}
            >
              <Edit3 size={15} /> Edit Profile
            </button>
            <Link to="/itinerary-builder" className="dashboard-primary-btn">
              <PlusCircle size={15} /> Plan New Trip
            </Link>
            {isAdmin && (
              <Link to="/admin" className="dashboard-secondary-btn">
                <Shield size={15} /> Admin Console
              </Link>
            )}
            <button
              type="button"
              className="dashboard-logout-btn"
              onClick={handleLogout}
            >
              <LogOut size={15} /> Logout
            </button>
          </div>
        </section>

        {/* Overview Metrics */}
        <section className="dashboard-metrics">
          <div className="metric-tile">
            <div className="metric-icon metric-icon-teal">
              <Compass size={18} />
            </div>
            <div>
              <span className="metric-label">Upcoming Trips</span>
              <strong className="metric-value">{upcomingBookings.length}</strong>
            </div>
          </div>

          <div className="metric-tile">
            <div className="metric-icon metric-icon-slate">
              <History size={18} />
            </div>
            <div>
              <span className="metric-label">Past &amp; Cancelled</span>
              <strong className="metric-value">
                {pastOrCancelledBookings.length}
              </strong>
            </div>
          </div>

          <div className="metric-tile">
            <div className="metric-icon metric-icon-amber">
              <MapPin size={18} />
            </div>
            <div>
              <span className="metric-label">Saved Itineraries</span>
              <strong className="metric-value">{savedTrips.length}</strong>
            </div>
          </div>
        </section>

        {actionNotice.text && (
          <div
            role="status"
            className={`dashboard-notice ${actionNotice.type || "success"}`}
          >
            {actionNotice.text}
          </div>
        )}

        {/* My Trips */}
        <section className="dashboard-card">
          <div className="dashboard-section-head">
            <div>
              <h2>My Trips</h2>
              <p className="dashboard-subtitle">
                Track confirmed bookings, complete payments, or cancel upcoming
                trips.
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
              All ({liveBookings.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tripFilter === "upcoming"}
              className={`trip-tab-btn${
                tripFilter === "upcoming" ? " active" : ""
              }`}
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

          {displayedBookings.length === 0 ? (
            <div className="dashboard-empty">
              <MapPin size={28} />
              <h3>
                {tripFilter === "upcoming"
                  ? "No upcoming trips"
                  : tripFilter === "past"
                    ? "No past or cancelled trips"
                    : "No booked trips yet"}
              </h3>
              <p>
                Explore curated tour packages and confirm your next journey in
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
                  <div
                    className="saved-trip-row"
                    key={b._id || b.bookingReference}
                  >
                    <div className="trip-row-main">
                      <div className="trip-badges-row">
                        <span className="trip-ref-tag">
                          {b.bookingReference}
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
                            className={`status-badge ${
                              past ? "status-completed" : "status-upcoming"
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
                          {b.paymentStatus === "Refund Requested"
                            ? "Refund Pending"
                            : b.paymentStatus || "Unpaid"}
                        </span>
                      </div>

                      <h3>{b.package?.title || "Tour Package"}</h3>
                      <p className="trip-meta-line">
                        <Calendar size={14} />{" "}
                        {b.travelDate
                          ? new Date(b.travelDate).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })
                          : "-"}{" "}
                        · {b.numTravelers} Travelers · {b.hotelTier}
                        {b.cabAddon ? " · Private Cab" : ""}
                      </p>
                    </div>

                    <div className="saved-trip-right">
                      <strong className="trip-price-tag">
                        {formatInr(b.totalAmount)}
                      </strong>

                      {b.bookingStatus === "Confirmed" &&
                        b.paymentStatus !== "Paid" && (
                          <button
                            type="button"
                            className="dashboard-primary-btn"
                            onClick={() => handlePayNow(b)}
                          >
                            <CreditCard size={15} /> Pay Now
                          </button>
                        )}

                      {canCancel && (
                        <button
                          type="button"
                          className="trip-cancel-btn"
                          disabled={cancellingId === cancelKey}
                          onClick={() => openCancelModal(b)}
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
        </section>

        {/* Saved Itineraries */}
        <section className="dashboard-card">
          <div className="dashboard-section-head">
            <div>
              <h2>Saved Trip Itineraries</h2>
              <p className="dashboard-subtitle">
                Resume custom day-by-day plans in the Itinerary Builder.
              </p>
            </div>
            <Link to="/destinations" className="dashboard-link">
              Explore Destinations →
            </Link>
          </div>

          {savedTrips.length === 0 ? (
            <div className="dashboard-empty">
              <MapPin size={28} />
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
                  className="saved-trip-row saved-itinerary-clickable"
                  key={trip.id}
                  onClick={() =>
                    navigate(
                      `/itinerary-builder?planId=${encodeURIComponent(trip.id)}`
                    )
                  }
                  title="Click to open in Itinerary Builder"
                >
                  <div className="trip-row-main">
                    <h3>{trip.title}</h3>
                    <p className="trip-meta-line">
                      <Calendar size={14} /> {trip.days?.length || 0} Days ·{" "}
                      {trip.travelers || 1} Travelers · Hotel: {trip.hotelTier}
                      {trip.cabAddon ? " · Private Cab" : ""}
                    </p>
                  </div>

                  <div
                    className="saved-trip-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <strong className="trip-price-tag">
                      {formatInr(
                        trip.totalEstimated ?? trip.breakdown?.grandTotal ?? 0
                      )}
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
        </section>
      </div>

      {/* Edit Profile Modal */}
      {editOpen && (
        <div
          className="profile-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-profile-title"
          onClick={() => setEditOpen(false)}
        >
          <div
            className="profile-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="profile-modal-head">
              <div>
                <h2 id="edit-profile-title">Edit Profile</h2>
                <p>Update your display name, phone, and profile photo.</p>
              </div>
              <button
                type="button"
                className="profile-modal-close"
                onClick={() => setEditOpen(false)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="profile-modal-form">
              <div className="profile-photo-editor">
                <div className="profile-photo-preview">
                  {profileImage ? (
                    <img src={profileImage} alt="Profile preview" />
                  ) : (
                    <span>{getInitials(profileName || user?.fullName)}</span>
                  )}
                </div>

                <div className="profile-photo-controls">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={handleImageFileChange}
                    style={{ display: "none" }}
                  />
                  <div className="profile-photo-btns">
                    <button
                      type="button"
                      className="dashboard-secondary-btn"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload size={14} /> Upload Photo
                    </button>
                    {profileImage && (
                      <button
                        type="button"
                        className="trip-cancel-btn"
                        onClick={() => setProfileImage("")}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <small>JPG, PNG or WebP · automatically resized</small>
                </div>
              </div>

              <label className="profile-field">
                <span>
                  <UserIcon size={13} /> Full Name
                </span>
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  placeholder="Enter your full name"
                  maxLength={100}
                  required
                />
              </label>

              <label className="profile-field">
                <span>
                  <Phone size={13} /> Phone Number
                </span>
                <input
                  type="tel"
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  maxLength={15}
                />
              </label>

              <label className="profile-field">
                <span>Image URL (optional)</span>
                <input
                  type="url"
                  value={
                    profileImage.startsWith("data:") ? "" : profileImage
                  }
                  onChange={(e) => setProfileImage(e.target.value)}
                  placeholder="https://example.com/avatar.jpg"
                />
              </label>

              {profileError && (
                <p className="profile-modal-error">{profileError}</p>
              )}

              <div className="profile-modal-footer">
                <button
                  type="button"
                  className="dashboard-secondary-btn"
                  onClick={() => setEditOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="dashboard-primary-btn"
                  disabled={savingProfile}
                >
                  <Check size={15} />{" "}
                  {savingProfile ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {cancelModalBooking && (() => {
        const totalAmt = Number(cancelModalBooking.totalAmount || 0);
        const deductionAmt = Math.round(totalAmt * 0.01);
        const refundAmt = Math.max(0, totalAmt - deductionAmt);
        const isPaid = cancelModalBooking.paymentStatus === "Paid";
        const activeKey =
          cancelModalBooking.bookingReference || cancelModalBooking._id;

        return (
          <div
            className="profile-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-trip-title"
            onClick={closeCancelModal}
          >
            <div
              className="profile-modal-card"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="profile-modal-head">
                <div>
                  <h2 id="cancel-trip-title">Cancel Booking</h2>
                  <p>
                    {cancelModalBooking.package?.title || "Tour Package"} ·{" "}
                    <strong>{cancelModalBooking.bookingReference}</strong>
                  </p>
                </div>
                <button
                  type="button"
                  className="profile-modal-close"
                  onClick={closeCancelModal}
                  aria-label="Close modal"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleConfirmCancel} className="profile-modal-form">
                <div className="cancel-reason-group">
                  <span className="cancel-field-label">
                    Select Reason for Cancellation
                  </span>
                  <div className="cancel-reason-list">
                    {CANCEL_REASONS.map((reason) => (
                      <label
                        key={reason}
                        className={`cancel-reason-option ${
                          cancelReasonOption === reason ? "selected" : ""
                        }`}
                      >
                        <input
                          type="radio"
                          name="cancelReason"
                          value={reason}
                          checked={cancelReasonOption === reason}
                          onChange={() => {
                            setCancelReasonOption(reason);
                            setCancelModalError("");
                          }}
                        />
                        <span>{reason}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <label className="profile-field">
                  <span>
                    Additional Details{" "}
                    {cancelReasonOption === "Other" ? "(Required)" : "(Optional)"}
                  </span>
                  <textarea
                    rows={3}
                    value={cancelReasonNote}
                    onChange={(e) => {
                      setCancelReasonNote(e.target.value);
                      if (cancelModalError) setCancelModalError("");
                    }}
                    placeholder="Write your reason or additional comments..."
                    maxLength={400}
                  />
                </label>

                <div className="cancel-refund-box">
                  <div className="cancel-refund-row">
                    <span>Total Booking Amount</span>
                    <strong>{formatInr(totalAmt)}</strong>
                  </div>
                  <div className="cancel-refund-row deduction">
                    <span>Cancellation Fee (1%)</span>
                    <strong>- {formatInr(deductionAmt)}</strong>
                  </div>
                  <div className="cancel-refund-divider" />
                  <div className="cancel-refund-row net">
                    <span>
                      {isPaid
                        ? "Refundable Amount (99%)"
                        : "Estimated Refund (if paid)"}
                    </span>
                    <strong>{formatInr(refundAmt)}</strong>
                  </div>
                  <p className="cancel-refund-note">
                    {isPaid
                      ? "After confirmation, your refund will be credited within 24 hours."
                      : "This booking is currently unpaid. Once paid & cancelled, 99% is refunded within 24 hours."}
                  </p>
                </div>

                {cancelModalError && (
                  <p className="profile-modal-error">{cancelModalError}</p>
                )}

                <div className="profile-modal-footer">
                  <button
                    type="button"
                    className="dashboard-secondary-btn"
                    onClick={closeCancelModal}
                    disabled={cancellingId === activeKey}
                  >
                    Keep Trip
                  </button>
                  <button
                    type="submit"
                    className="trip-cancel-confirm-btn"
                    disabled={cancellingId === activeKey}
                  >
                    <XCircle size={15} />{" "}
                    {cancellingId === activeKey
                      ? "Cancelling..."
                      : "Confirm Cancellation"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

export default Dashboard;

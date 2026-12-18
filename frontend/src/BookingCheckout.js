import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  CheckCircle2,
  Copy,
  Check,
  Calendar,
  Users,
  ShieldCheck,
  ArrowLeft,
  Car,
  Building2,
} from "lucide-react";
import { useAuth } from "./context/AuthContext";
import { fetchDestinations } from "./api/destinationsApi";
import {
  BOOKING_CAB_DAILY_RATE,
  BOOKING_HOTEL_RATES,
  calculateCheckoutPricing,
  createBooking,
} from "./api/bookingsApi";
import "./BookingCheckout.css";

const BOOKINGS_STORAGE_KEY = "saved_confirmed_bookings";

function getDefaultTravelDate() {
  const d = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

function BookingCheckout() {
  const [searchParams] = useSearchParams();
  const { user, token } = useAuth();

  const paramPackageId =
    searchParams.get("packageId") || searchParams.get("destinationId") || "";
  const paramTravelers = Math.max(1, Number(searchParams.get("travelers")) || 2);
  const paramHotelTier = searchParams.get("hotelTier") || "Standard";
  const paramCabAddon = searchParams.get("cabAddon") === "true";

  const [catalogOptions, setCatalogOptions] = useState([]);
  const [selectedPackageId, setSelectedPackageId] = useState(paramPackageId);
  const [travelDate, setTravelDate] = useState(getDefaultTravelDate);
  const [numTravelers, setNumTravelers] = useState(paramTravelers);
  const [hotelTier, setHotelTier] = useState(
    BOOKING_HOTEL_RATES[paramHotelTier] !== undefined ? paramHotelTier : "Standard"
  );
  const [cabAddon, setCabAddon] = useState(paramCabAddon);

  const [travelerDetails, setTravelerDetails] = useState({
    fullName: user?.fullName || "",
    email: user?.email || "",
    phone: "",
    specialRequests: "",
  });

  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [copiedRef, setCopiedRef] = useState(false);

  useEffect(() => {
    if (user) {
      setTravelerDetails((prev) => ({
        ...prev,
        fullName: prev.fullName || user.fullName || "",
        email: prev.email || user.email || "",
      }));
    }
  }, [user]);

  useEffect(() => {
    const controller = new AbortController();
    setLoadingCatalog(true);

    fetchDestinations({}, { signal: controller.signal })
      .then((data) => {
        const list = Array.isArray(data.destinations) ? data.destinations : [];
        const flatPackages = [];
        for (const dest of list) {
          for (const pkg of dest.packages || []) {
            flatPackages.push({
              packageId: String(pkg.package_id),
              destinationId: String(dest.destination_id),
              destinationName: dest.name,
              city: dest.city,
              country: dest.country,
              title: pkg.title,
              durationDays: pkg.duration_days,
              pricePerPerson: pkg.price_per_person,
              maxGroupSize: pkg.max_group_size,
              imageUrl: dest.image_url,
            });
          }
        }
        setCatalogOptions(flatPackages);

        if (flatPackages.length > 0) {
          const matched =
            flatPackages.find((p) => p.packageId === String(paramPackageId)) ||
            flatPackages.find((p) => p.destinationId === String(paramPackageId)) ||
            flatPackages[0];
          setSelectedPackageId(matched.packageId);
        }
        setLoadingCatalog(false);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setLoadingCatalog(false);
        }
      });

    return () => controller.abort();
  }, [paramPackageId]);

  const selectedPackage = useMemo(
    () =>
      catalogOptions.find((p) => p.packageId === String(selectedPackageId)) ||
      null,
    [catalogOptions, selectedPackageId]
  );

  const pricing = useMemo(
    () =>
      calculateCheckoutPricing({
        pricePerPerson: selectedPackage?.pricePerPerson ?? 0,
        durationDays: selectedPackage?.durationDays ?? 1,
        numTravelers,
        hotelTier,
        cabAddon,
      }),
    [selectedPackage, numTravelers, hotelTier, cabAddon]
  );

  const handleDetailChange = (e) => {
    setTravelerDetails((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError("");
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const result = await createBooking(
        {
          packageId: Number(selectedPackageId) || selectedPackageId,
          travelDate,
          numTravelers: Number(numTravelers),
          hotelTier,
          cabAddon,
          travelerDetails,
        },
        token
      );

      setConfirmedBooking(result);

      try {
        const existing = JSON.parse(
          localStorage.getItem(BOOKINGS_STORAGE_KEY) || "[]"
        );
        const nextList = [
          {
            bookingReference: result.bookingReference,
            packageTitle:
              result.booking?.packageTitle || selectedPackage?.title,
            destinationName:
              result.booking?.destinationName ||
              selectedPackage?.destinationName,
            travelDate,
            numTravelers: Number(numTravelers),
            hotelTier,
            cabAddon,
            totalAmount: result.pricingBreakdown?.grandTotal ?? pricing.grandTotal,
            bookingStatus: result.booking?.bookingStatus || "Confirmed",
            createdAt: new Date().toISOString(),
          },
          ...(Array.isArray(existing) ? existing : []),
        ].slice(0, 20);
        localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(nextList));
      } catch {
        // Ignore storage errors
      }
    } catch (err) {
      setError(err.message || "Unable to complete booking. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyRef = () => {
    if (!confirmedBooking?.bookingReference) return;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(confirmedBooking.bookingReference);
    }
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2000);
  };

  if (confirmedBooking) {
    const refId = confirmedBooking.bookingReference;
    const summary = confirmedBooking.pricingBreakdown || pricing;

    return (
      <div className="checkout-page">
        <div className="checkout-container">
          <div className="confirmation-card">
            <div className="confirmation-icon">
              <CheckCircle2 size={46} />
            </div>
            <span className="checkout-badge">ATOMIC BOOKING CONFIRMED</span>
            <h1>Your Trip is Booked!</h1>
            <p className="confirmation-sub">
              Seats have been reserved and your booking receipt is ready.
            </p>

            <div className="booking-ref-box">
              <span>BOOKING REFERENCE ID</span>
              <div className="booking-ref-row">
                <strong data-testid="booking-reference-id">{refId}</strong>
                <button
                  type="button"
                  className="copy-ref-btn"
                  onClick={handleCopyRef}
                >
                  {copiedRef ? <Check size={16} /> : <Copy size={16} />}
                  {copiedRef ? "Copied" : "Copy"}
                </button>
              </div>
            </div>

            <div className="confirmation-grid">
              <div>
                <span>Package</span>
                <strong>
                  {confirmedBooking.booking?.packageTitle ||
                    selectedPackage?.title}
                </strong>
              </div>
              <div>
                <span>Destination</span>
                <strong>
                  {confirmedBooking.booking?.destinationName ||
                    selectedPackage?.destinationName}
                </strong>
              </div>
              <div>
                <span>Lead Traveler</span>
                <strong>{travelerDetails.fullName}</strong>
              </div>
              <div>
                <span>Travel Date</span>
                <strong>{travelDate}</strong>
              </div>
              <div>
                <span>Travelers</span>
                <strong>{numTravelers}</strong>
              </div>
              <div>
                <span>Total Paid (incl. 5% GST)</span>
                <strong>
                  ₹{Number(summary.grandTotal || 0).toLocaleString("en-IN")}
                </strong>
              </div>
            </div>

            <div className="confirmation-actions">
              <Link to="/dashboard" className="checkout-primary-btn">
                View in My Dashboard
              </Link>
              <button
                type="button"
                className="checkout-secondary-btn"
                onClick={() => setConfirmedBooking(null)}
              >
                Book Another Trip
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="checkout-container">
        <div className="checkout-top-bar">
          <Link to="/packages" className="checkout-back-link">
            <ArrowLeft size={16} /> Back to Packages
          </Link>
          <span className="checkout-badge">DAY 6 · ATOMIC BOOKING CHECKOUT</span>
        </div>

        <form className="checkout-layout" onSubmit={handleConfirmBooking}>
          <div className="checkout-main">
            <div className="checkout-card">
              <h2>1. Select Package &amp; Trip Options</h2>

              <div className="checkout-grid">
                <div className="checkout-field span-2">
                  <label htmlFor="checkout-package">Tour Package</label>
                  <select
                    id="checkout-package"
                    className="form-select"
                    disabled={loadingCatalog}
                    value={selectedPackageId}
                    onChange={(e) => setSelectedPackageId(e.target.value)}
                  >
                    {catalogOptions.map((pkg) => (
                      <option key={pkg.packageId} value={pkg.packageId}>
                        {pkg.destinationName} — {pkg.title} ({pkg.durationDays}{" "}
                        Days · ₹{pkg.pricePerPerson.toLocaleString("en-IN")})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="checkout-field">
                  <label htmlFor="checkout-date">
                    <Calendar size={14} /> Travel Date
                  </label>
                  <input
                    id="checkout-date"
                    type="date"
                    className="form-control"
                    min={getTodayDate()}
                    value={travelDate}
                    onChange={(e) => setTravelDate(e.target.value)}
                    required
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="checkout-travelers">
                    <Users size={14} /> Number of Travelers
                  </label>
                  <input
                    id="checkout-travelers"
                    type="number"
                    className="form-control"
                    min="1"
                    max={selectedPackage?.maxGroupSize || 20}
                    value={numTravelers}
                    onChange={(e) =>
                      setNumTravelers(Math.max(1, Number(e.target.value) || 1))
                    }
                    required
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="checkout-hotel">
                    <Building2 size={14} /> Hotel Tier
                  </label>
                  <select
                    id="checkout-hotel"
                    className="form-select"
                    value={hotelTier}
                    onChange={(e) => setHotelTier(e.target.value)}
                  >
                    <option value="Standard">Standard (Included)</option>
                    <option value="Deluxe">Deluxe (+₹1,000 / day / person)</option>
                    <option value="Luxury">Luxury (+₹2,500 / day / person)</option>
                  </select>
                </div>

                <div className="checkout-field cab-field">
                  <label className="checkout-cab-toggle">
                    <input
                      type="checkbox"
                      checked={cabAddon}
                      onChange={(e) => setCabAddon(e.target.checked)}
                    />
                    <span>
                      <Car size={15} /> Private Sightseeing Cab (+₹
                      {BOOKING_CAB_DAILY_RATE.toLocaleString("en-IN")}/day)
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <div className="checkout-card">
              <h2>2. Traveler Details</h2>

              <div className="checkout-grid">
                <div className="checkout-field">
                  <label htmlFor="traveler-name">Full Name</label>
                  <input
                    id="traveler-name"
                    type="text"
                    name="fullName"
                    className="form-control"
                    placeholder="Lead traveler full name"
                    value={travelerDetails.fullName}
                    onChange={handleDetailChange}
                    minLength={2}
                    required
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="traveler-email">Email Address</label>
                  <input
                    id="traveler-email"
                    type="email"
                    name="email"
                    className="form-control"
                    placeholder="traveler@example.com"
                    value={travelerDetails.email}
                    onChange={handleDetailChange}
                    required
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="traveler-phone">Phone Number</label>
                  <input
                    id="traveler-phone"
                    type="tel"
                    name="phone"
                    className="form-control"
                    placeholder="+91 98765 43210"
                    value={travelerDetails.phone}
                    onChange={handleDetailChange}
                    minLength={7}
                    maxLength={20}
                    required
                  />
                </div>

                <div className="checkout-field span-2">
                  <label htmlFor="traveler-requests">
                    Special Requests (Optional)
                  </label>
                  <textarea
                    id="traveler-requests"
                    name="specialRequests"
                    rows="2"
                    className="form-control"
                    placeholder="Dietary needs, room preferences, or pickup notes..."
                    value={travelerDetails.specialRequests}
                    onChange={handleDetailChange}
                    maxLength={500}
                  />
                </div>
              </div>
            </div>
          </div>

          <aside className="checkout-sidebar">
            <div className="checkout-card summary-sticky">
              <h3>Booking Summary</h3>

              {selectedPackage && (
                <div className="summary-pkg-meta">
                  <strong>{selectedPackage.title}</strong>
                  <span>
                    {selectedPackage.destinationName} ·{" "}
                    {selectedPackage.durationDays} Days
                  </span>
                </div>
              )}

              <div className="checkout-breakdown">
                <div className="breakdown-line">
                  <span>Base Package ({numTravelers} travelers)</span>
                  <strong>
                    ₹{pricing.basePackageTotal.toLocaleString("en-IN")}
                  </strong>
                </div>
                <div className="breakdown-line">
                  <span>Hotel Tier ({hotelTier})</span>
                  <strong>
                    ₹{pricing.hotelUpgradeCost.toLocaleString("en-IN")}
                  </strong>
                </div>
                <div className="breakdown-line">
                  <span>Private Cab Add-On</span>
                  <strong>
                    ₹{pricing.cabAddonCost.toLocaleString("en-IN")}
                  </strong>
                </div>
                {pricing.groupDiscountAmount > 0 && (
                  <div className="breakdown-line discount">
                    <span>
                      Group Discount ({Math.round(pricing.groupDiscountRate * 100)}
                      %)
                    </span>
                    <strong>
                      -₹{pricing.groupDiscountAmount.toLocaleString("en-IN")}
                    </strong>
                  </div>
                )}
                <div className="breakdown-line">
                  <span>GST (5%)</span>
                  <strong>₹{pricing.gstAmount.toLocaleString("en-IN")}</strong>
                </div>
              </div>

              <div className="checkout-total-row">
                <span>Total Amount</span>
                <h2>₹{pricing.grandTotal.toLocaleString("en-IN")}</h2>
              </div>

              {error && (
                <div className="checkout-error" role="alert">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="checkout-confirm-btn"
                disabled={submitting || loadingCatalog || !selectedPackage}
              >
                <ShieldCheck size={18} />
                {submitting
                  ? "Confirming Reservation..."
                  : "Confirm Booking & Get Reference ID"}
              </button>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}

export default BookingCheckout;

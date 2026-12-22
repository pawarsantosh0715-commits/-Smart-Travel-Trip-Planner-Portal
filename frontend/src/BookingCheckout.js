import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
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

const API_BASE_URL = (process.env.REACT_APP_API_URL || "").replace(/\/$/, "");
const BOOKINGS_STORAGE_KEY = "saved_confirmed_bookings";

function getDefaultTravelDate() {
  const d = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

function createEmptyTraveler(overrides = {}) {
  return {
    fullName: "",
    email: "",
    phone: "",
    age: "",
    gender: "Prefer not to say",
    idType: "",
    idNumber: "",
    ...overrides,
  };
}

function BookingCheckout() {
  const { packageId: routePackageId } = useParams();
  const [searchParams] = useSearchParams();
  const { user, token, isAuthenticated } = useAuth();

  const paramPackageId =
    routePackageId || searchParams.get("packageId") || searchParams.get("destinationId") || "";
  const paramDestination = (searchParams.get("destination") || "").trim().toLowerCase();
  const paramPackageName = (searchParams.get("package") || "").trim().toLowerCase();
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

  const [travelers, setTravelers] = useState(() =>
    Array.from({ length: paramTravelers }, (_, idx) =>
      idx === 0
        ? createEmptyTraveler({
            fullName: user?.fullName || "",
            email: user?.email || "",
            phone: user?.phone || "",
          })
        : createEmptyTraveler()
    )
  );
  const [specialRequests, setSpecialRequests] = useState("");

  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [copiedRef, setCopiedRef] = useState(false);

  // Sync travelers list length when numTravelers changes, preserving entered details
  useEffect(() => {
    const count = Math.max(1, Math.min(20, Number(numTravelers) || 1));
    setTravelers((prev) => {
      if (prev.length === count) return prev;
      if (prev.length > count) return prev.slice(0, count);
      return [
        ...prev,
        ...Array.from({ length: count - prev.length }, () =>
          createEmptyTraveler()
        ),
      ];
    });
  }, [numTravelers]);

  // Pre-fill Lead Traveler (Traveler 1) from logged-in user
  useEffect(() => {
    if (user) {
      setTravelers((prev) =>
        prev.map((t, idx) =>
          idx === 0
            ? {
                ...t,
                fullName: t.fullName || user.fullName || "",
                email: t.email || user.email || "",
                phone: t.phone || user.phone || "",
              }
            : t
        )
      );
    }
  }, [user]);

  useEffect(() => {
    const controller = new AbortController();
    setLoadingCatalog(true);

    fetch(`${API_BASE_URL}/api/trips?limit=50`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("Trips unavailable"))))
      .then((data) => {
        const trips = Array.isArray(data.trips) ? data.trips : [];
        if (trips.length > 0) {
          const mapped = trips.map((trip) => ({
            packageId: String(trip._id),
            destinationId: String(trip.destination?._id || ""),
            destinationName: trip.destination?.name || trip.title,
            city: trip.destination?.city || "",
            country: trip.destination?.country || "",
            title: trip.title,
            durationDays: trip.durationDays,
            pricePerPerson: trip.pricePerPerson,
            maxGroupSize: trip.maxGroupSize || 20,
            imageUrl: trip.destination?.imageUrl || "/home/goa.jpg",
          }));
          setCatalogOptions(mapped);
          const matched =
            mapped.find((p) => p.packageId === String(paramPackageId)) ||
            mapped.find((p) => p.destinationId === String(paramPackageId)) ||
            (paramPackageName &&
              mapped.find((p) => (p.title || "").toLowerCase() === paramPackageName)) ||
            (paramDestination &&
              mapped.find((p) =>
                (p.destinationName || "").toLowerCase().includes(paramDestination)
              )) ||
            mapped[0];
          setSelectedPackageId(matched.packageId);
          setLoadingCatalog(false);
          return null;
        }
        return fetchDestinations({}, { signal: controller.signal });
      })
      .then((destData) => {
        if (!destData) return;
        const list = Array.isArray(destData.destinations)
          ? destData.destinations
          : [];
        const flatPackages = [];
        for (const dest of list) {
          for (const pkg of dest.packages || []) {
            flatPackages.push({
              packageId: String(pkg._id || pkg.package_id),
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
            (paramPackageName &&
              flatPackages.find((p) => (p.title || "").toLowerCase() === paramPackageName)) ||
            (paramDestination &&
              flatPackages.find((p) =>
                (p.destinationName || "").toLowerCase().includes(paramDestination)
              )) ||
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
  }, [paramPackageId, paramDestination, paramPackageName]);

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

  const handleTravelerChange = (index, field, value) => {
    setTravelers((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
    if (error) setError("");
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    setError("");

    if (!isAuthenticated || !token) {
      setError("Please login first to confirm your booking.");
      return;
    }

    const count = Math.max(1, Number(numTravelers) || 1);
    const activeTravelers = travelers.slice(0, count);

    for (let i = 0; i < activeTravelers.length; i += 1) {
      const t = activeTravelers[i];
      if (!t.fullName.trim() || t.fullName.trim().length < 2) {
        setError(`Please enter a valid full name for Traveler ${i + 1}.`);
        return;
      }
      if (!t.age || Number(t.age) < 1 || Number(t.age) > 120) {
        setError(`Please enter a valid age (1–120) for ${t.fullName.trim()}.`);
        return;
      }
      if (!t.email.trim() || !t.email.includes("@")) {
        setError(`Please enter a valid email address for ${t.fullName.trim()}.`);
        return;
      }
    }

    setSubmitting(true);

    const lead = activeTravelers[0];
    const travelersPayload = activeTravelers.map((t, idx) => ({
      fullName: t.fullName.trim(),
      age: Number(t.age),
      gender: t.gender || "Prefer not to say",
      email: t.email.trim().toLowerCase(),
      ...(t.phone.trim() ? { phone: t.phone.trim() } : {}),
      ...(t.idType ? { idType: t.idType } : {}),
      ...(t.idNumber.trim() ? { idNumber: t.idNumber.trim() } : {}),
      ...(idx === 0 && specialRequests.trim()
        ? { specialRequests: specialRequests.trim() }
        : {}),
    }));

    try {
      const result = await createBooking(
        {
          packageId: selectedPackageId,
          travelDate,
          numTravelers: count,
          travelers: travelersPayload,
          hotelTier,
          cabAddon,
          contactEmail: lead.email.trim().toLowerCase(),
          contactPhone: lead.phone.trim(),
          specialRequests: specialRequests.trim() || undefined,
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
              result.booking?.package?.title || selectedPackage?.title,
            destinationName: selectedPackage?.destinationName,
            travelDate,
            numTravelers: count,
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
                  {confirmedBooking.booking?.package?.title ||
                    selectedPackage?.title}
                </strong>
              </div>
              <div>
                <span>Destination</span>
                <strong>{selectedPackage?.destinationName}</strong>
              </div>
              <div>
                <span>Lead Traveler</span>
                <strong>{travelers[0]?.fullName || "-"}</strong>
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
              <h2>2. Traveler Details ({numTravelers} Separate Travelers)</h2>
              <p className="checkout-helper-text">
                Enter each traveler&apos;s own name, age, email, phone, and gender
                so every ticket and booking record shows individual details.
              </p>

              <div className="travelers-form-stack">
                {travelers.map((traveler, index) => (
                  <div className="traveler-subcard" key={index}>
                    <div className="traveler-subcard-head">
                      <strong>
                        {index === 0
                          ? "Traveler 1 (Lead Traveler)"
                          : `Traveler ${index + 1}`}
                      </strong>
                      <span className={`traveler-role-pill${index === 0 ? " lead" : ""}`}>
                        {index === 0 ? "Lead" : "Co-Traveler"}
                      </span>
                    </div>

                    <div className="checkout-grid">
                      <div className="checkout-field">
                        <label htmlFor={`traveler-name-${index}`}>Full Name</label>
                        <input
                          id={`traveler-name-${index}`}
                          type="text"
                          className="form-control"
                          placeholder={
                            index === 0
                              ? "Lead traveler full name"
                              : `Traveler ${index + 1} full name`
                          }
                          value={traveler.fullName}
                          onChange={(e) =>
                            handleTravelerChange(index, "fullName", e.target.value)
                          }
                          minLength={2}
                          required
                        />
                      </div>

                      <div className="checkout-field">
                        <label htmlFor={`traveler-email-${index}`}>Email Address</label>
                        <input
                          id={`traveler-email-${index}`}
                          type="email"
                          className="form-control"
                          placeholder={`traveler${index + 1}@example.com`}
                          value={traveler.email}
                          onChange={(e) =>
                            handleTravelerChange(index, "email", e.target.value)
                          }
                          required
                        />
                      </div>

                      <div className="checkout-field">
                        <label htmlFor={`traveler-phone-${index}`}>
                          Phone Number{index === 0 ? "" : " (Optional)"}
                        </label>
                        <input
                          id={`traveler-phone-${index}`}
                          type="tel"
                          className="form-control"
                          placeholder="+91 98765 43210"
                          value={traveler.phone}
                          onChange={(e) =>
                            handleTravelerChange(index, "phone", e.target.value)
                          }
                          minLength={index === 0 ? 7 : undefined}
                          maxLength={20}
                          required={index === 0}
                        />
                      </div>

                      <div className="checkout-field">
                        <label htmlFor={`traveler-age-${index}`}>Age</label>
                        <input
                          id={`traveler-age-${index}`}
                          type="number"
                          className="form-control"
                          placeholder="e.g. 25"
                          min="1"
                          max="120"
                          value={traveler.age}
                          onChange={(e) =>
                            handleTravelerChange(index, "age", e.target.value)
                          }
                          required
                        />
                      </div>

                      <div className="checkout-field">
                        <label htmlFor={`traveler-gender-${index}`}>Gender</label>
                        <select
                          id={`traveler-gender-${index}`}
                          className="form-select"
                          value={traveler.gender}
                          onChange={(e) =>
                            handleTravelerChange(index, "gender", e.target.value)
                          }
                        >
                          <option value="Prefer not to say">Prefer not to say</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>

                      <div className="checkout-field">
                        <label htmlFor={`traveler-idtype-${index}`}>
                          ID Type (Optional)
                        </label>
                        <select
                          id={`traveler-idtype-${index}`}
                          className="form-select"
                          value={traveler.idType}
                          onChange={(e) =>
                            handleTravelerChange(index, "idType", e.target.value)
                          }
                        >
                          <option value="">Select ID</option>
                          <option value="Passport">Passport</option>
                          <option value="Aadhaar">Aadhaar</option>
                          <option value="Driving License">Driving License</option>
                          <option value="National ID">National ID</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>

                      {traveler.idType && (
                        <div className="checkout-field span-2">
                          <label htmlFor={`traveler-idnum-${index}`}>
                            {traveler.idType} Number
                          </label>
                          <input
                            id={`traveler-idnum-${index}`}
                            type="text"
                            className="form-control"
                            placeholder={`Enter ${traveler.idType} number`}
                            value={traveler.idNumber}
                            onChange={(e) =>
                              handleTravelerChange(index, "idNumber", e.target.value)
                            }
                            maxLength={50}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="checkout-field span-2" style={{ marginTop: "16px" }}>
                <label htmlFor="traveler-requests">
                  Special Requests (Optional)
                </label>
                <textarea
                  id="traveler-requests"
                  rows="2"
                  className="form-control"
                  placeholder="Dietary needs, room preferences, or pickup notes..."
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  maxLength={500}
                />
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

              {!isAuthenticated && (
                <div className="checkout-error" role="status">
                  Please <Link to="/login">login</Link> to confirm your booking.
                </div>
              )}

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

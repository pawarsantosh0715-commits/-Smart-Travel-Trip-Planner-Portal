
import React, { useState } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import {
  MapPin,
  CalendarDays,
  Users,
  User,
  ArrowLeft,
  ArrowRight,
  Plane,
  CheckCircle,
  X,
  CreditCard,
  ShieldCheck,
} from "lucide-react";

import "./Booking.css";

function Booking() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const destination = searchParams.get("destination") || "";
  const packageName = searchParams.get("package") || "";
const priceValue = searchParams.get("price");

const price = priceValue
  ? Number(priceValue.replace(/[^\d.]/g, ""))
  : 0;

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    travelDate: "",
    travellers: "1",
    specialRequest: "",
  });

  const [errors, setErrors] = useState({});
  const [showConfirmation, setShowConfirmation] = useState(false);

  const totalPrice = price * Number(formData.travellers);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Please enter your full name";
    }

    if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email";
    }

    if (!/^\d{10}$/.test(formData.phone)) {
      newErrors.phone = "Enter a valid 10-digit mobile number";
    }

    if (!formData.travelDate) {
      newErrors.travelDate = "Please select travel date";
    } else if (
      new Date(formData.travelDate + "T00:00:00") <
      new Date(new Date().toDateString())
    ) {
      newErrors.travelDate = "Please select a future date";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      setShowConfirmation(true);
    }
  };

  const bookingData = {
    ...formData,
    destination,
    packageName,
    pricePerPerson: price,
    totalPrice,
  };

  const handleContinuePayment = () => {
    navigate("/payment", {
      state: {
        bookingData,
      },
    });
  };

  return (
    <>
      <main className="booking-page">

        {/* PAGE HEADER */}
        
{/* PAGE HEADER */}
<section className="booking-header">

  {/* Background Travel Video */}
  <video
    className="booking-header-video"
    autoPlay
    muted
    loop
    playsInline
    preload="auto"
  >
    <source src="/travel4.mp4" type="video/mp4" />
  </video>

  {/* Video Overlay */}
  <div className="booking-header-overlay"></div>

  {/* Header Content */}
  <div className="booking-header-content">
    <span className="booking-eyebrow">
      YOUR NEXT ADVENTURE
    </span>

    <h1>Book Your Journey</h1>

    <p>
      Complete your travel details and get ready
      for an unforgettable experience.
    </p>
  </div>

</section>


        <div className="booking-container">

          <Link
            to={destination ? "/destinations" : "/packages"}
            className="booking-back"
          >
            <ArrowLeft size={18} />
            Back to Explore
          </Link>

          <div className="booking-layout">

            {/* BOOKING FORM */}
            <section className="booking-form-card">

              <div className="booking-form-heading">
                <div className="booking-heading-icon">
                  <Plane size={23} />
                </div>

                <div>
                  <h2>Travel Information</h2>
                  <p>Enter your details to reserve your trip.</p>
                </div>
              </div>

              <form onSubmit={handleSubmit}>

                <div className="booking-form-section">
                  <h3>
                    <User size={19} />
                    Personal Information
                  </h3>

                  <div className="booking-input-group">
                    <label>Full Name *</label>

                    <input
                      type="text"
                      name="fullName"
                      placeholder="Enter your full name"
                      value={formData.fullName}
                      onChange={handleChange}
                    />

                    {errors.fullName && (
                      <small>{errors.fullName}</small>
                    )}
                  </div>

                  <div className="booking-input-row">

                    <div className="booking-input-group">
                      <label>Email Address *</label>

                      <input
                        type="email"
                        name="email"
                        placeholder="example@gmail.com"
                        value={formData.email}
                        onChange={handleChange}
                      />

                      {errors.email && (
                        <small>{errors.email}</small>
                      )}
                    </div>

                    <div className="booking-input-group">
                      <label>Mobile Number *</label>

                      <input
                        type="tel"
                        name="phone"
                        placeholder="10-digit mobile number"
                        value={formData.phone}
                        onChange={handleChange}
                      />

                      {errors.phone && (
                        <small>{errors.phone}</small>
                      )}
                    </div>

                  </div>
                </div>

                <div className="booking-form-section">
                  <h3>
                    <CalendarDays size={19} />
                    Trip Information
                  </h3>

                  <div className="booking-input-row">

                    <div className="booking-input-group">
                      <label>Travel Date *</label>

                      <input
                        type="date"
                        name="travelDate"
                        min={new Date().toLocaleDateString("en-CA")}
                        value={formData.travelDate}
                        onChange={handleChange}
                      />

                      {errors.travelDate && (
                        <small>{errors.travelDate}</small>
                      )}
                    </div>

                    <div className="booking-input-group">
                      <label>Number of Travellers *</label>

                      <select
                        name="travellers"
                        value={formData.travellers}
                        onChange={handleChange}
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(
                          (num) => (
                            <option key={num} value={num}>
                              {num} {num === 1
                                ? "Traveller"
                                : "Travellers"}
                            </option>
                          )
                        )}
                      </select>
                    </div>

                  </div>

                  <div className="booking-input-group">
                    <label>Special Requests (Optional)</label>

                    <textarea
                      name="specialRequest"
                      placeholder="Any special requirements for your journey?"
                      rows="4"
                      value={formData.specialRequest}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="booking-submit-btn"
                >
                  Confirm Booking Details
                  <ArrowRight size={19} />
                </button>

                <p className="booking-secure-note">
                  <CheckCircle size={15} />
                  Your travel information will be handled securely.
                </p>

              </form>
            </section>

            {/* BOOKING SUMMARY */}
            <aside className="booking-summary">

              <div className="booking-summary-top">
                <span>YOUR TRIP SUMMARY</span>
                <h2>Booking Overview</h2>
              </div>

              <div className="booking-summary-icon">
                <Plane size={30} />
              </div>

              <div className="booking-summary-info">
                <span>
                  {packageName
                    ? "SELECTED PACKAGE"
                    : "SELECTED DESTINATION"}
                </span>

                <h3>
                  {packageName || destination || "Choose Your Journey"}
                </h3>

                {destination && (
                  <p>
                    <MapPin size={16} />
                    {destination}
                  </p>
                )}
              </div>

              <div className="booking-summary-divider" />

              <div className="booking-summary-row">
                <span>
                  <Users size={17} />
                  Travellers
                </span>

                <strong>{formData.travellers}</strong>
              </div>

              <div className="booking-summary-row">
                <span>Price per person</span>

                <strong>
                  {price > 0
                    ? `₹${price.toLocaleString("en-IN")}`
                    : "To be confirmed"}
                </strong>
              </div>

              <div className="booking-summary-row">
                <span>Travel date</span>
                <strong>
                  {formData.travelDate || "Not selected"}
                </strong>
              </div>

              <div className="booking-summary-divider" />

              <div className="booking-total">
                <span>Total Estimated Price</span>

                <h2>
                  {price > 0
                    ? `₹${totalPrice.toLocaleString("en-IN")}`
                    : "To be confirmed"}
                </h2>
              </div>

              <div className="booking-summary-footer">
                <CheckCircle size={18} />

                <p>
                  Your journey details will be reviewed before
                  final confirmation.
                </p>
              </div>

            </aside>

          </div>
        </div>
      </main>

      {/* CENTER BOOKING CONFIRMATION POPUP */}
      {showConfirmation && (
        <div
          className="booking-modal-overlay"
          onClick={() => setShowConfirmation(false)}
        >
          <div
            className="booking-confirmation-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <button
              className="booking-modal-close"
              onClick={() => setShowConfirmation(false)}
              type="button"
            >
              <X size={21} />
            </button>

            <div className="booking-success-icon">
              <CheckCircle size={38} />
            </div>

            <span className="booking-modal-label">
              BOOKING DETAILS VERIFIED
            </span>

            <h2>You're Almost Ready!</h2>

            <p className="booking-modal-description">
              Your travel details have been submitted successfully.
              Review your trip summary and continue to payment.
            </p>

            <div className="booking-modal-trip">
              <div>
                <span>DESTINATION / PACKAGE</span>
                <strong>
                  {packageName || destination || "Your Journey"}
                </strong>
              </div>

              <div>
                <span>TRAVEL DATE</span>
                <strong>{formData.travelDate}</strong>
              </div>

              <div>
                <span>TRAVELLERS</span>
                <strong>{formData.travellers}</strong>
              </div>

              <div>
                <span>TOTAL ESTIMATED PRICE</span>
                <strong className="booking-modal-price">
                  {price > 0
                    ? `₹${totalPrice.toLocaleString("en-IN")}`
                    : "To be confirmed"}
                </strong>
              </div>
            </div>

            <button
              type="button"
              className="booking-payment-btn"
              onClick={handleContinuePayment}
            >
              Continue to Payment
              <CreditCard size={19} />
            </button>

            <button
              type="button"
              className="booking-edit-btn"
              onClick={() => setShowConfirmation(false)}
            >
              Edit Booking Details
            </button>

            <div className="booking-modal-secure">
              <ShieldCheck size={16} />
              Secure payment process
            </div>

          </div>
        </div>
      )}

    </>
  );
}

export default Booking;

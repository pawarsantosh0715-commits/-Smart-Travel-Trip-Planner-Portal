
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle,
  CreditCard,
  ShieldCheck,
  Plane,
  Wallet,
  X,
} from "lucide-react";

import "./Payment.css";

function Payment() {
  const location = useLocation();
  const navigate = useNavigate();

  const booking = location.state?.bookingData;

  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [showSuccess, setShowSuccess] = useState(false);
  const [isPayLater, setIsPayLater] = useState(false);

  if (!booking) {
    return (
      <div className="payment-empty">
        <h2>No Booking Details Found</h2>
        <p>Please complete your booking first.</p>
        <button onClick={() => navigate("/destinations")}>
          Explore Destinations
        </button>
      </div>
    );
  }

  const amount = Number(booking.totalPrice) || 0;

 const handlePayment = () => {
  setIsPayLater(false);
  setShowSuccess(true);
};
  const handlePayLater = () => {
  setIsPayLater(true);
  setShowSuccess(true);
};

  return (
    <>
      <main className="payment-page">

        {/* PAYMENT HEADER WITH VIDEO */}
        <section className="payment-header">

          <video
            className="payment-header-video"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
          >
            <source
              src="/payment.mp4"
              type="video/mp4"
            />
          </video>

          <div className="payment-header-overlay"></div>

          <div className="payment-header-content">
            <span>YOUR NEXT ADVENTURE</span>

            <h1>Complete Your Payment</h1>

            <p>
              Review your booking and select your preferred
              payment method.
            </p>
          </div>

        </section>

        <div className="payment-container">

          <button
            className="payment-back"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={18} />
            Back to Booking
          </button>

          <div className="payment-layout">

            {/* PAYMENT METHODS */}
            <section className="payment-method-card">

              <div className="payment-title">
                <div className="payment-title-icon">
                  <CreditCard size={23} />
                </div>

                <div>
                  <h2>Payment Method</h2>
                  <p>Select how you would like to pay.</p>
                </div>
              </div>

              <label className={`payment-option ${paymentMethod === "upi" ? "active" : ""}`}>
                <input
                  type="radio"
                  name="payment"
                  value="upi"
                  checked={paymentMethod === "upi"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />

                <Wallet size={23} />

                <div>
                  <strong>UPI Payment</strong>
                  <small>Google Pay, PhonePe, Paytm</small>
                </div>

                {paymentMethod === "upi" && (
                  <CheckCircle className="payment-check" size={20} />
                )}
              </label>

              <label className={`payment-option ${paymentMethod === "card" ? "active" : ""}`}>
                <input
                  type="radio"
                  name="payment"
                  value="card"
                  checked={paymentMethod === "card"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />

                <CreditCard size={23} />

                <div>
                  <strong>Credit / Debit Card</strong>
                  <small>Visa, Mastercard and other cards</small>
                </div>

                {paymentMethod === "card" && (
                  <CheckCircle className="payment-check" size={20} />
                )}
              </label>

              <label className={`payment-option ${paymentMethod === "netbanking" ? "active" : ""}`}>
                <input
                  type="radio"
                  name="payment"
                  value="netbanking"
                  checked={paymentMethod === "netbanking"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />

                <ShieldCheck size={23} />

                <div>
                  <strong>Net Banking</strong>
                  <small>Pay using your bank account</small>
                </div>

                {paymentMethod === "netbanking" && (
                  <CheckCircle className="payment-check" size={20} />
                )}
              </label>

              <div className="payment-demo-note">
                <ShieldCheck size={19} />
                <p>
                  Demo payment interface. Connect a payment
                  gateway to process real transactions.
                </p>
              </div>

              <button
                className="payment-confirm-btn"
                onClick={handlePayment}
              >
                Pay ₹{amount.toLocaleString("en-IN")}
                <ArrowLeft className="payment-arrow" size={19} />
              </button>
                <button
  type="button"
  className="payment-later-btn"
  onClick={handlePayLater}
>
  Pay Later
  <ArrowLeft size={19} />
</button>
            </section>

            {/* ORDER SUMMARY */}
            <aside className="payment-summary">

              <span className="payment-summary-label">
                BOOKING SUMMARY
              </span>

              <h2>Your Journey</h2>

              <div className="payment-trip-icon">
                <Plane size={32} />
              </div>

              <h3>
                {booking.packageName || booking.destination}
              </h3>

              {booking.destination && booking.packageName && (
                <p>{booking.destination}</p>
              )}

              <div className="payment-divider" />

              <div className="payment-summary-row">
                <span>Traveller Name</span>
                <strong>{booking.fullName}</strong>
              </div>

              <div className="payment-summary-row">
                <span>Email</span>
                <strong>{booking.email}</strong>
              </div>

              <div className="payment-summary-row">
                <span>Travel Date</span>
                <strong>{booking.travelDate}</strong>
              </div>

              <div className="payment-summary-row">
                <span>Travellers</span>
                <strong>{booking.travellers}</strong>
              </div>

              <div className="payment-summary-row">
                <span>Price per person</span>
                <strong>
                  ₹{Number(booking.pricePerPerson).toLocaleString("en-IN")}
                </strong>
              </div>

              <div className="payment-divider" />

              <div className="payment-total">
                <span>Total Amount</span>
                <h2>₹{amount.toLocaleString("en-IN")}</h2>
              </div>

              <div className="payment-secure">
                <CheckCircle size={18} />
                Secure payment interface
              </div>

            </aside>

          </div>
        </div>

        {/* PAYMENT SUCCESS POPUP */}
        {showSuccess && (
          <div className="payment-success-overlay">
            <div className="payment-success-modal">

              <button
                className="success-close-btn"
                onClick={() => setShowSuccess(false)}
                aria-label="Close popup"
              >
                <X size={20} />
              </button>

              <div className="success-icon">
                <CheckCircle size={55} />
              </div>

             <span className="success-label">
  {isPayLater ? "PAYMENT PENDING" : "PAYMENT CONFIRMATION"}
</span>

              <h2>
  {isPayLater ? "Booking Reserved!" : "Payment Successful!"}
</h2>

              <p>
                Thank you for choosing us. Your journey booking
                has been confirmed successfully.
              </p>

              <div className="success-amount">
                ₹{amount.toLocaleString("en-IN")}
              </div>

              <span className="success-method">
                Payment Method: {paymentMethod.toUpperCase()}
              </span>

              <div className="success-booking-info">
                <div>
                  <span>Traveller</span>
                  <strong>{booking.fullName}</strong>
                </div>

                <div>
                  <span>Destination</span>
                  <strong>{booking.destination}</strong>
                </div>
              </div>

              <button
                className="success-home-btn"
                onClick={() => navigate("/")}
              >
                Back to Home
              </button>

              <small className="success-thankyou">
                Happy Journey!
              </small>

            </div>
          </div>
        )}

      </main>
    </>
  );
}

export default Payment;

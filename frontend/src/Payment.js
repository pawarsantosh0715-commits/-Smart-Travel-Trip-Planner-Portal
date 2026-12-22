import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { jsPDF } from "jspdf";
import {
  ArrowLeft,
  CheckCircle,
  CreditCard,
  Download,
  Printer,
  ShieldCheck,
  Plane,
  Wallet,
  X,
} from "lucide-react";

import { useAuth } from "./context/AuthContext";
import { payBooking } from "./api/bookingsApi";
import "./Payment.css";

function generateReceiptId() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `ST-RCP-${y}${m}${d}-${suffix}`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function generatePdfReceipt({ booking, amount, paymentMethod, receiptId, paidAt }) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 44;
  const contentWidth = pageWidth - margin * 2;

  // Branded Teal Header Banner
  doc.setFillColor(14, 159, 145);
  doc.rect(0, 0, pageWidth, 122, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("SmartTravels", margin, 52);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text("OFFICIAL PAYMENT RECEIPT", margin, 72);

  doc.setFontSize(10);
  doc.text("Receipt ID", pageWidth - margin, 48, { align: "right" });
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(receiptId, pageWidth - margin, 66, { align: "right" });

  // Confirmation Badge
  let y = 152;
  doc.setFillColor(239, 250, 247);
  doc.roundedRect(margin, y - 16, 158, 24, 12, 12, "F");
  doc.setTextColor(8, 127, 116);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("PAYMENT CONFIRMED", margin + 16, y);

  // Amount Paid Highlight
  doc.setTextColor(24, 59, 58);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("TOTAL AMOUNT PAID", pageWidth - margin, y - 14, { align: "right" });
  doc.setTextColor(14, 159, 145);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text(`Rs. ${amount.toLocaleString("en-IN")}`, pageWidth - margin, y + 6, {
    align: "right",
  });

  y += 38;
  doc.setDrawColor(217, 235, 231);
  doc.setLineWidth(1);
  doc.line(margin, y, pageWidth - margin, y);
  y += 28;

  // Booking & Payment Rows
  const rows = [
    ["Booking Reference", booking.bookingReference || receiptId],
    ["Payment Date & Time", paidAt],
    ["Payment Method", paymentMethod.toUpperCase()],
    ["Payment Status", "Paid / Confirmed"],
    ["Traveller Name", booking.fullName || "-"],
    ["Email Address", booking.email || "-"],
    ...(booking.phone ? [["Phone Number", booking.phone]] : []),
    ["Package", booking.packageName || booking.destination || "-"],
    ["Destination", booking.destination || "-"],
    ["Travel Date", booking.travelDate || "-"],
    ["Number of Travellers", String(booking.travellers || booking.numTravelers || 1)],
    ...(booking.hotelTier ? [["Hotel Tier", booking.hotelTier]] : []),
    ...(booking.cabAddon !== undefined
      ? [["Private Cab Add-On", booking.cabAddon ? "Included" : "Not Added"]]
      : []),
    [
      "Price per Person",
      `Rs. ${Number(booking.pricePerPerson || 0).toLocaleString("en-IN")}`,
    ],
    ...(booking.specialRequests
      ? [["Special Requests", booking.specialRequests]]
      : []),
  ];

  rows.forEach(([label, value], index) => {
    if (index % 2 === 0) {
      doc.setFillColor(246, 251, 250);
      doc.rect(margin, y - 15, contentWidth, 28, "F");
    }
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(100, 116, 139);
    doc.text(label, margin + 12, y + 2);

    doc.setFont("helvetica", "bold");
    doc.setTextColor(24, 59, 58);
    const wrapped = doc.splitTextToSize(String(value), 260);
    doc.text(wrapped[0], pageWidth - margin - 12, y + 2, { align: "right" });
    y += 28;
  });

  // Total Footer Box
  y += 16;
  doc.setFillColor(239, 250, 247);
  doc.roundedRect(margin, y, contentWidth, 48, 8, 8, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(24, 59, 58);
  doc.text("Total Paid", margin + 16, y + 29);
  doc.setTextColor(14, 159, 145);
  doc.setFontSize(18);
  doc.text(`Rs. ${amount.toLocaleString("en-IN")}`, pageWidth - margin - 16, y + 30, {
    align: "right",
  });

  // Thank-you Footer
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(130, 146, 148);
  doc.text(
    "Thank you for choosing SmartTravels. Wishing you a Happy Journey!",
    pageWidth / 2,
    y + 82,
    { align: "center" }
  );
  doc.text(
    "This is a computer-generated receipt and requires no physical signature.",
    pageWidth / 2,
    y + 98,
    { align: "center" }
  );

  doc.save(`SmartTravels-Receipt-${receiptId}.pdf`);
}

function buildPrintableHtml({ booking, amount, paymentMethod, receiptId, paidAt }) {
  const rows = [
    ["Booking Reference", booking.bookingReference || receiptId],
    ["Payment Date", paidAt],
    ["Payment Method", paymentMethod.toUpperCase()],
    ["Traveller Name", booking.fullName || "-"],
    ["Email", booking.email || "-"],
    ...(booking.phone ? [["Phone", booking.phone]] : []),
    ["Package", booking.packageName || booking.destination || "-"],
    ["Destination", booking.destination || "-"],
    ["Travel Date", booking.travelDate || "-"],
    ["Travellers", String(booking.travellers || booking.numTravelers || 1)],
    ...(booking.hotelTier ? [["Hotel Tier", booking.hotelTier]] : []),
    ...(booking.cabAddon !== undefined
      ? [["Private Cab Add-On", booking.cabAddon ? "Included" : "Not Added"]]
      : []),
    [
      "Price per Person",
      `₹${Number(booking.pricePerPerson || 0).toLocaleString("en-IN")}`,
    ],
  ];

  const rowsHtml = rows
    .map(
      ([label, val]) =>
        `<tr><td style="padding:9px 12px;border-bottom:1px solid #e6efed;color:#64748b;font-size:13px;">${escapeHtml(label)}</td><td style="padding:9px 12px;border-bottom:1px solid #e6efed;color:#183b3a;font-size:13px;font-weight:600;text-align:right;">${escapeHtml(val)}</td></tr>`
    )
    .join("");

  return `<!DOCTYPE html><html><head><meta charset="UTF-8"/><title>Receipt ${escapeHtml(receiptId)}</title><style>body{font-family:"Segoe UI",Arial,sans-serif;padding:28px;color:#183b3a;} .card{max-width:600px;margin:0 auto;border:1px solid #d9ebe7;border-radius:14px;overflow:hidden;} .hd{background:#0e9f91;color:#fff;padding:22px 26px;display:flex;justify-content:space-between;align-items:center;} table{width:100%;border-collapse:collapse;} .tot{display:flex;justify-content:space-between;padding:18px 26px;background:#effaf7;font-weight:700;font-size:18px;color:#0e9f91;}</style></head><body><div class="card"><div class="hd"><div><h2 style="margin:0;">SmartTravels</h2><small>Official Payment Receipt</small></div><div style="text-align:right;"><small>Receipt ID</small><div style="font-weight:700;">${escapeHtml(receiptId)}</div></div></div><div style="padding:18px 26px;"><table>${rowsHtml}</table></div><div class="tot"><span style="color:#183b3a;">Total Paid</span><span>₹${amount.toLocaleString("en-IN")}</span></div></div></body></html>`;
}

function Payment() {
  const location = useLocation();
  const navigate = useNavigate();
  const { token } = useAuth();

  const booking = location.state?.bookingData;

  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [processing, setProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
<<<<<<< HEAD
  const [isPayLater, setIsPayLater] = useState(false);
=======
  const [receiptMeta, setReceiptMeta] = useState(null);
>>>>>>> bce1ad27fbf2193f56422468727fde0f273643ca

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

<<<<<<< HEAD
 const handlePayment = () => {
  setIsPayLater(false);
  setShowSuccess(true);
};
  const handlePayLater = () => {
  setIsPayLater(true);
  setShowSuccess(true);
};
=======
  const handlePayment = async () => {
    setPaymentError("");
    const bookingKey = booking.bookingReference || booking._id;
    if (bookingKey && token) {
      setProcessing(true);
      try {
        await payBooking(bookingKey, token);
      } catch (err) {
        setPaymentError(err.message || "Payment failed. Please try again.");
        setProcessing(false);
        return;
      }
      setProcessing(false);
    }

    setReceiptMeta({
      receiptId: booking.bookingReference || generateReceiptId(),
      paidAt: new Date().toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    });
    setShowSuccess(true);
  };
>>>>>>> bce1ad27fbf2193f56422468727fde0f273643ca

  const handleDownloadPdf = () => {
    const receiptId = receiptMeta?.receiptId || generateReceiptId();
    const paidAt = receiptMeta?.paidAt || new Date().toLocaleString("en-IN");
    generatePdfReceipt({ booking, amount, paymentMethod, receiptId, paidAt });
  };

  const handlePrintReceipt = () => {
    const receiptId = receiptMeta?.receiptId || generateReceiptId();
    const paidAt = receiptMeta?.paidAt || new Date().toLocaleString("en-IN");
    const html = buildPrintableHtml({
      booking,
      amount,
      paymentMethod,
      receiptId,
      paidAt,
    });
    const printWindow = window.open("", "_blank", "width=760,height=760");
    if (printWindow) {
      printWindow.document.open();
      printWindow.document.write(html);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        try {
          printWindow.print();
        } catch {
          // Ignore if already closed
        }
      }, 250);
    } else {
      window.print();
    }
  };

  return (
    <>
      <main className="payment-page">
<<<<<<< HEAD

        {/* PAYMENT HEADER WITH VIDEO */}
=======
>>>>>>> bce1ad27fbf2193f56422468727fde0f273643ca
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

              <label
                className={`payment-option ${
                  paymentMethod === "upi" ? "active" : ""
                }`}
              >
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

              <label
                className={`payment-option ${
                  paymentMethod === "card" ? "active" : ""
                }`}
              >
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

              <label
                className={`payment-option ${
                  paymentMethod === "netbanking" ? "active" : ""
                }`}
              >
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

              {paymentError && (
                <p style={{ color: "#b91c1c", fontSize: "14px", marginBottom: "10px" }}>
                  {paymentError}
                </p>
              )}

              <button
                className="payment-confirm-btn"
                disabled={processing}
                onClick={handlePayment}
              >
                {processing
                  ? "Processing Payment..."
                  : `Pay ₹${amount.toLocaleString("en-IN")}`}
                <ArrowLeft className="payment-arrow" size={19} />
              </button>
<<<<<<< HEAD
                <button
  type="button"
  className="payment-later-btn"
  onClick={handlePayLater}
>
  Pay Later
  <ArrowLeft size={19} />
</button>
=======
>>>>>>> bce1ad27fbf2193f56422468727fde0f273643ca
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

              <h3>{booking.packageName || booking.destination}</h3>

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

<<<<<<< HEAD
        {/* PAYMENT SUCCESS POPUP */}
=======
        {/* PAYMENT SUCCESS & RECEIPT TICKET MODAL */}
>>>>>>> bce1ad27fbf2193f56422468727fde0f273643ca
        {showSuccess && (
          <div className="payment-success-overlay">
            <div className="receipt-ticket-modal">
              {/* Branded Teal Header */}
              <div className="receipt-ticket-head">
                <button
                  type="button"
                  className="receipt-close-btn"
                  onClick={() => setShowSuccess(false)}
                  aria-label="Close receipt"
                >
                  <X size={18} />
                </button>

<<<<<<< HEAD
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
=======
                <div className="receipt-check-halo">
                  <CheckCircle size={30} />
>>>>>>> bce1ad27fbf2193f56422468727fde0f273643ca
                </div>

                <span className="receipt-head-tag">PAYMENT CONFIRMED</span>
                <h2>₹{amount.toLocaleString("en-IN")}</h2>
                <p>
                  Receipt #{receiptMeta?.receiptId} · Paid via{" "}
                  {paymentMethod.toUpperCase()}
                </p>
              </div>

              {/* Ticket Perforation Divider */}
              <div className="receipt-tear-line">
                <span className="receipt-notch left" />
                <span className="receipt-dash" />
                <span className="receipt-notch right" />
              </div>

              {/* Clean 2-Column Booking Details Grid */}
              <div className="receipt-ticket-body">
                <div className="receipt-info-grid">
                  <div>
                    <span>Traveller</span>
                    <strong>{booking.fullName || "-"}</strong>
                  </div>
                  <div>
                    <span>Destination</span>
                    <strong>{booking.destination || "-"}</strong>
                  </div>
                  <div>
                    <span>Email</span>
                    <strong>{booking.email || "-"}</strong>
                  </div>
                  <div>
                    <span>Travel Date</span>
                    <strong>{booking.travelDate || "-"}</strong>
                  </div>
                  <div>
                    <span>Travellers</span>
                    <strong>
                      {booking.travellers || booking.numTravelers || 1} Guest(s)
                    </strong>
                  </div>
                  <div>
                    <span>Price / Person</span>
                    <strong>
                      ₹{Number(booking.pricePerPerson || 0).toLocaleString("en-IN")}
                    </strong>
                  </div>
                  <div>
                    <span>Paid On</span>
                    <strong>{receiptMeta?.paidAt}</strong>
                  </div>
                  <div>
                    <span>Status</span>
                    <strong className="receipt-paid-text">Confirmed · Paid</strong>
                  </div>
                  {booking.phone && (
                    <div>
                      <span>Phone</span>
                      <strong>{booking.phone}</strong>
                    </div>
                  )}
                  {booking.hotelTier && (
                    <div>
                      <span>Hotel Tier</span>
                      <strong>{booking.hotelTier}</strong>
                    </div>
                  )}
                  {booking.cabAddon !== undefined && (
                    <div>
                      <span>Private Cab</span>
                      <strong>{booking.cabAddon ? "Included" : "Not Added"}</strong>
                    </div>
                  )}
                </div>

                {booking.specialRequests && (
                  <div className="receipt-note-box">
                    <span>Special Requests:</span> {booking.specialRequests}
                  </div>
                )}

                <div className="receipt-action-row">
                  <button
                    type="button"
                    className="receipt-action-btn primary"
                    onClick={handleDownloadPdf}
                  >
                    <Download size={16} />
                    Download PDF
                  </button>
                  <button
                    type="button"
                    className="receipt-action-btn secondary"
                    onClick={handlePrintReceipt}
                  >
                    <Printer size={16} />
                    Print Receipt
                  </button>
                </div>

                <button
                  type="button"
                  className="receipt-home-link"
                  onClick={() =>
                    navigate(
                      booking.bookingReference || booking._id
                        ? "/dashboard"
                        : "/"
                    )
                  }
                >
                  {booking.bookingReference || booking._id
                    ? "Back to Dashboard"
                    : "Back to Home"}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}

export default Payment;

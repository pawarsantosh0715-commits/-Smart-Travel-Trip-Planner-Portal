import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  FileText,
  Lock,
  Cookie,
  ChevronDown,
  ArrowRight,
} from "lucide-react";
import "./LegalPages.css";

const TERMS_CLAUSES = [
  {
    id: "booking",
    title: "1. Reservations & Atomic Seat Locking",
    body: "All tour bookings are subject to real-time package availability for the chosen travel date. When you confirm checkout, seats are locked atomically and assigned a unique ST-YYYYMMDD reference ID.",
  },
  {
    id: "pricing",
    title: "2. Group Discounts, Add-Ons & 5% GST",
    body: "Pricing is calculated transparently from base per-person fare, selected hotel tier (Standard, Deluxe, Luxury), optional private cab add-on, automatic group discounts (10% for 4–6 travelers, 15% for 7+), and 5% GST.",
  },
  {
    id: "responsibilities",
    title: "3. Traveler Responsibilities",
    body: "Travelers are responsible for entering accurate contact emails, 10-digit mobile numbers, and valid future travel dates before completing payment.",
  },
];

function TermsConditions() {
  const [openId, setOpenId] = useState("booking");

  return (
    <main className="lp-shell">
      <section className="lp-hero">
        <div className="lp-hero-grid-bg" />
        <div className="lp-hero-inner">
          <div>
            <span className="lp-kicker">
              <FileText size={15} /> Security &amp; Privacy
            </span>
            <h1>Terms &amp; Conditions</h1>
            <p className="lp-hero-sub">
              Transparent rules for tour bookings, dynamic pricing, and our
              24-hour admin-verified refund workflow.
            </p>
          </div>
          <div className="lp-hero-summary">
            <div className="lp-hero-summary-title">Key Booking Rules</div>
            <div className="lp-hero-stat-list">
              <div className="lp-hero-stat">
                <span>Group Discount</span>
                <strong>10% (4+) / 15% (7+)</strong>
              </div>
              <div className="lp-hero-stat">
                <span>Tax Rate</span>
                <strong>5% GST</strong>
              </div>
              <div className="lp-hero-stat">
                <span>Cancellation Fee</span>
                <strong>1% Flat</strong>
              </div>
              <div className="lp-hero-stat">
                <span>Refund Window</span>
                <strong>Within 24 Hours</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="lp-tabs-bar">
        <nav className="lp-tabs-inner" aria-label="Security and Privacy pages">
          <Link to="/privacy-policy" className="lp-tab">
            <ShieldCheck size={15} /> Privacy Policy
          </Link>
          <Link to="/terms" className="lp-tab active">
            <FileText size={15} /> Terms &amp; Conditions
          </Link>
          <Link to="/security" className="lp-tab">
            <Lock size={15} /> Data Security
          </Link>
          <Link to="/cookie-policy" className="lp-tab">
            <Cookie size={15} /> Cookie Policy
          </Link>
        </nav>
      </div>

      <div className="lp-body">
        <aside className="lp-sidebar">
          <div className="lp-toc">
            <p className="lp-toc-title">On This Page</p>
            <div className="lp-toc-list">
              <a href="#refund-flow" className="lp-toc-item">
                Refund &amp; Cancellation Flow
              </a>
              <a href="#pricing-rules" className="lp-toc-item">
                Pricing &amp; Tax Rules
              </a>
              <a href="#service-clauses" className="lp-toc-item">
                Service Clauses
              </a>
            </div>
          </div>
          <div className="lp-side-note">
            <strong>Need to cancel a trip?</strong>
            Open your upcoming bookings in{" "}
            <Link to="/dashboard" style={{ color: "inherit", fontWeight: 700 }}>
              Dashboard
            </Link>{" "}
            to submit a reason and track your refund status.
          </div>
        </aside>

        <div className="lp-main">
          <section id="refund-flow" className="lp-block">
            <h2>Cancellation &amp; Refund Workflow</h2>
            <p className="lp-block-lead">
              Every paid cancellation follows a fair 3-step verification flow so
              your refund is tracked end-to-end.
            </p>
            <div className="lp-timeline">
              <div className="lp-step">
                <span className="lp-step-tag">Step 1</span>
                <h4>Submit Reason</h4>
                <p>
                  Select a cancellation reason in your Dashboard. Status changes
                  to <strong>Refund Pending</strong>.
                </p>
              </div>
              <div className="lp-step">
                <span className="lp-step-tag">Step 2</span>
                <h4>1% Fee Applied</h4>
                <p>
                  A flat 1% processing fee is deducted and a 99% refund request
                  is routed to Admin.
                </p>
              </div>
              <div className="lp-step">
                <span className="lp-step-tag">Step 3</span>
                <h4>24-Hour Credit</h4>
                <p>
                  Once Admin approves the request, status updates to{" "}
                  <strong>Refunded</strong> within 24 hours.
                </p>
              </div>
            </div>
          </section>

          <section id="pricing-rules" className="lp-block">
            <h2>Pricing &amp; Discount Rules</h2>
            <p className="lp-block-lead">
              All trip quotes are itemized upfront with zero hidden charges.
            </p>
            <div className="lp-callout-grid">
              <div className="lp-callout">
                <h4>Automatic Group Savings</h4>
                <p>
                  Groups of 4–6 travelers receive 10% off subtotal; 7+ travelers
                  automatically receive 15% off.
                </p>
              </div>
              <div className="lp-callout">
                <h4>PDF &amp; Printable Receipts</h4>
                <p>
                  Every completed payment generates a downloadable PDF receipt
                  with your reference ID and breakdown.
                </p>
              </div>
            </div>
          </section>

          <section id="service-clauses" className="lp-block">
            <h2>Service Clauses</h2>
            <div className="lp-accordion">
              {TERMS_CLAUSES.map((clause) => {
                const isOpen = openId === clause.id;
                return (
                  <div
                    key={clause.id}
                    className={`lp-acc-item ${isOpen ? "open" : ""}`}
                  >
                    <button
                      type="button"
                      className="lp-acc-btn"
                      onClick={() => setOpenId(isOpen ? "" : clause.id)}
                      aria-expanded={isOpen}
                    >
                      <span>{clause.title}</span>
                      <ChevronDown size={18} className="lp-acc-chevron" />
                    </button>
                    {isOpen && <div className="lp-acc-body">{clause.body}</div>}
                  </div>
                );
              })}
            </div>

            <div className="lp-btn-row" style={{ marginTop: 20 }}>
              <Link to="/packages" className="lp-btn primary">
                Explore Tour Packages <ArrowRight size={15} />
              </Link>
              <Link to="/dashboard" className="lp-btn">
                View My Bookings
              </Link>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

export default TermsConditions;

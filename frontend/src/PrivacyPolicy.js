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

const PRIVACY_ACCORDIONS = [
  {
    id: "usage",
    title: "How We Use Your Travel Data",
    summary:
      "Every piece of information is tied directly to booking fulfillment, pricing accuracy, and account safety.",
    points: [
      "Reserve tour package seats atomically and generate ST-YYYYMMDD reference IDs.",
      "Compute dynamic pricing, hotel upgrades, group discounts, and 5% GST.",
      "Track active JWT login sessions so you can revoke unfamiliar devices anytime.",
      "Process cancellation requests, 1% fee deductions, and 24-hour refunds.",
    ],
  },
  {
    id: "sharing",
    title: "Third-Party Sharing & Zero Data Selling",
    summary:
      "SmartTravels never sells, rents, or trades traveler profiles to ad networks or data brokers.",
    points: [
      "Booking details are used strictly for itinerary coordination and receipt generation.",
      "No third-party advertising pixels or cross-site behavioral trackers are embedded.",
    ],
  },
  {
    id: "rights",
    title: "Your Rights: Export, Edit & Deletion",
    summary:
      "You remain in full control of your personal information at every stage.",
    points: [
      "Update your name, phone number, and profile photo anytime in Dashboard.",
      "Revoke active sessions or update your password from Account Settings.",
      "Request full account deletion by writing to support@travelmate.com.",
    ],
  },
];

function PrivacyPolicy() {
  const [openId, setOpenId] = useState("usage");

  return (
    <main className="lp-shell">
      <section className="lp-hero">
        <div className="lp-hero-grid-bg" />
        <div className="lp-hero-inner">
          <div>
            <span className="lp-kicker">
              <ShieldCheck size={15} /> Security &amp; Privacy
            </span>
            <h1>Privacy Policy</h1>
            <p className="lp-hero-sub">
              Clear, plain-English commitments on what traveler data we collect,
              why we need it, and how you control it.
            </p>
          </div>
          <div className="lp-hero-summary">
            <div className="lp-hero-summary-title">Policy Snapshot</div>
            <div className="lp-hero-stat-list">
              <div className="lp-hero-stat">
                <span>Effective Date</span>
                <strong>Dec 2026</strong>
              </div>
              <div className="lp-hero-stat">
                <span>Ad Trackers</span>
                <strong>None (0)</strong>
              </div>
              <div className="lp-hero-stat">
                <span>Password Storage</span>
                <strong>Bcrypt Hashed</strong>
              </div>
              <div className="lp-hero-stat">
                <span>Data Selling</span>
                <strong>Never</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="lp-tabs-bar">
        <nav className="lp-tabs-inner" aria-label="Security and Privacy pages">
          <Link to="/privacy-policy" className="lp-tab active">
            <ShieldCheck size={15} /> Privacy Policy
          </Link>
          <Link to="/terms" className="lp-tab">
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
              <a href="#data-matrix" className="lp-toc-item">
                Data Collection Matrix
              </a>
              <a href="#policy-details" className="lp-toc-item">
                Usage, Sharing &amp; Rights
              </a>
            </div>
          </div>
          <div className="lp-side-note">
            <strong>Questions?</strong>
            Contact our privacy team at support@travelmate.com or manage your
            profile directly in{" "}
            <Link to="/dashboard" style={{ color: "inherit", fontWeight: 700 }}>
              Dashboard
            </Link>
            .
          </div>
        </aside>

        <div className="lp-main">
          <section id="data-matrix" className="lp-block">
            <h2>Data Collection Matrix</h2>
            <p className="lp-block-lead">
              We collect only the minimum fields required to authenticate your
              account, confirm tour reservations, and protect your sessions.
            </p>
            <div className="lp-table-wrap">
              <table className="lp-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Fields Collected</th>
                    <th>Purpose &amp; Retention</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Account Identity</td>
                    <td>Full name, email, phone, avatar</td>
                    <td>Login, receipts &amp; profile display while account is active</td>
                  </tr>
                  <tr>
                    <td>Trip &amp; Bookings</td>
                    <td>Package, travel date, guest count, special requests</td>
                    <td>Seat reservation, PDF receipts &amp; refund processing</td>
                  </tr>
                  <tr>
                    <td>Session Audit</td>
                    <td>JWT token ID, device label, login timestamp</td>
                    <td>Active session list &amp; instant revocation in Settings</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section id="policy-details" className="lp-block">
            <h2>Usage, Sharing &amp; Your Rights</h2>
            <p className="lp-block-lead">
              Expand any section below to inspect how SmartTravels handles your
              records.
            </p>
            <div className="lp-accordion">
              {PRIVACY_ACCORDIONS.map((item) => {
                const isOpen = openId === item.id;
                return (
                  <div
                    key={item.id}
                    className={`lp-acc-item ${isOpen ? "open" : ""}`}
                  >
                    <button
                      type="button"
                      className="lp-acc-btn"
                      onClick={() => setOpenId(isOpen ? "" : item.id)}
                      aria-expanded={isOpen}
                    >
                      <span>{item.title}</span>
                      <ChevronDown size={18} className="lp-acc-chevron" />
                    </button>
                    {isOpen && (
                      <div className="lp-acc-body">
                        <p style={{ margin: 0 }}>{item.summary}</p>
                        <ul>
                          {item.points.map((pt) => (
                            <li key={pt}>{pt}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="lp-btn-row" style={{ marginTop: 20 }}>
              <Link to="/security" className="lp-btn primary">
                Inspect Data Security <ArrowRight size={15} />
              </Link>
              <Link to="/settings" className="lp-btn">
                Manage Account Sessions
              </Link>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

export default PrivacyPolicy;

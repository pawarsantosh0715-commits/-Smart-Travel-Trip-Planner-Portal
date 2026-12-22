import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  FileText,
  Lock,
  Cookie,
  KeyRound,
  Server,
  Database,
  ShieldAlert,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import "./LegalPages.css";

const SECURITY_LAYERS = [
  {
    id: "auth",
    label: "Auth & JWT Sessions",
    icon: KeyRound,
    title: "Bcrypt Hashing & Tracked JWT Sessions",
    description:
      "Every password is salted and hashed with bcryptjs before reaching MongoDB. Logins issue signed JWTs backed by server-side Session records.",
    checks: [
      "Salted bcrypt password hashing for both Users and Admins",
      "Separate User and Admin Mongoose collections",
      "Per-device session tracking with one-click revocation in Settings",
    ],
  },
  {
    id: "rbac",
    label: "Role-Based Access",
    icon: ShieldAlert,
    title: "Strict Middleware & Ownership Guards",
    description:
      "Protected endpoints verify Bearer tokens and enforce role and record ownership before returning or mutating any data.",
    checks: [
      "requireRole('admin') blocks non-admin access with HTTP 403",
      "Users can only view, pay, or cancel their own bookings",
      "Refund approvals require authenticated Admin privileges",
    ],
  },
  {
    id: "db",
    label: "Atomic Transactions",
    icon: Database,
    title: "MongoDB Transactions & Seat Integrity",
    description:
      "Booking creation, payment confirmation, and cancellation execute inside MongoDB transactions with standalone fallback support.",
    checks: [
      "Prevents overbooking when multiple travelers reserve simultaneously",
      "Indexed collections for fast, predictable query performance",
      "Automated live database snapshots via backup scripts",
    ],
  },
  {
    id: "api",
    label: "API Hardening",
    icon: Server,
    title: "Input Validation & Safe Error Handling",
    description:
      "All incoming parameters, ObjectIds, and search queries are validated before hitting the database.",
    checks: [
      "Regex escaping on destination and trip search queries",
      "ObjectId validation with clean 400/404 JSON responses",
      "Internal errors never leak stack traces or DB URIs to clients",
    ],
  },
];

function DataSecurity() {
  const [activeLayerId, setActiveLayerId] = useState("auth");
  const activeLayer =
    SECURITY_LAYERS.find((l) => l.id === activeLayerId) || SECURITY_LAYERS[0];

  return (
    <main className="lp-shell">
      <section className="lp-hero">
        <div className="lp-hero-grid-bg" />
        <div className="lp-hero-inner">
          <div>
            <span className="lp-kicker">
              <Lock size={15} /> Security &amp; Privacy
            </span>
            <h1>Data Security</h1>
            <p className="lp-hero-sub">
              Explore the authentication, transaction, and API hardening layers
              protecting your SmartTravels account and bookings.
            </p>
          </div>
          <div className="lp-hero-summary">
            <div className="lp-hero-summary-title">Security Posture</div>
            <div className="lp-hero-stat-list">
              <div className="lp-hero-stat">
                <span>Password Hashing</span>
                <strong>bcrypt (Salted)</strong>
              </div>
              <div className="lp-hero-stat">
                <span>Session Control</span>
                <strong>JWT + Revocation</strong>
              </div>
              <div className="lp-hero-stat">
                <span>DB Consistency</span>
                <strong>Atomic Txns</strong>
              </div>
              <div className="lp-hero-stat">
                <span>Admin Isolation</span>
                <strong>RBAC Protected</strong>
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
          <Link to="/terms" className="lp-tab">
            <FileText size={15} /> Terms &amp; Conditions
          </Link>
          <Link to="/security" className="lp-tab active">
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
              <a href="#live-controls" className="lp-toc-item">
                Active Security Controls
              </a>
              <a href="#architecture" className="lp-toc-item">
                Interactive Defense Stack
              </a>
            </div>
          </div>
          <div className="lp-side-note">
            <strong>Manage Your Devices</strong>
            Review active sessions or rotate your password anytime in{" "}
            <Link to="/settings" style={{ color: "inherit", fontWeight: 700 }}>
              Account Settings
            </Link>
            .
          </div>
        </aside>

        <div className="lp-main">
          <section id="live-controls" className="lp-block">
            <h2>Active Security Controls</h2>
            <p className="lp-block-lead">
              Core safeguards enabled across the SmartTravels API and database.
            </p>
            <div className="lp-status-strip">
              <div className="lp-status-pill">
                <span className="lp-live-dot" /> Bcrypt Hashing Active
              </div>
              <div className="lp-status-pill">
                <span className="lp-live-dot" /> JWT Session Tracking
              </div>
              <div className="lp-status-pill">
                <span className="lp-live-dot" /> Atomic Seat Locking
              </div>
              <div className="lp-status-pill">
                <span className="lp-live-dot" /> RBAC Route Guards
              </div>
            </div>
          </section>

          <section id="architecture" className="lp-block">
            <h2>Interactive Defense Stack</h2>
            <p className="lp-block-lead">
              Select a layer on the left to inspect how it protects your data.
            </p>
            <div className="lp-arch-grid">
              <div className="lp-arch-tabs">
                {SECURITY_LAYERS.map((layer) => {
                  const Icon = layer.icon;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      className={`lp-arch-tab ${
                        activeLayerId === layer.id ? "active" : ""
                      }`}
                      onClick={() => setActiveLayerId(layer.id)}
                    >
                      <Icon size={16} />
                      <span>{layer.label}</span>
                    </button>
                  );
                })}
              </div>

              <div key={activeLayer.id} className="lp-arch-panel">
                <h3>{activeLayer.title}</h3>
                <p>{activeLayer.description}</p>
                <div className="lp-arch-checks">
                  {activeLayer.checks.map((chk) => (
                    <div key={chk} className="lp-arch-check">
                      <CheckCircle2 size={16} color="#0f766e" />
                      <span>{chk}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lp-btn-row" style={{ marginTop: 20 }}>
              <Link to="/settings" className="lp-btn primary">
                Open Security Settings <ArrowRight size={15} />
              </Link>
              <Link to="/cookie-policy" className="lp-btn">
                Manage Cookie Preferences
              </Link>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

export default DataSecurity;

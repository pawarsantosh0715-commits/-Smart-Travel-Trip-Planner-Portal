import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  FileText,
  Lock,
  Cookie,
  Check,
  RotateCcw,
} from "lucide-react";
import "./LegalPages.css";

const COOKIE_PREF_KEY = "smarttravels_cookie_prefs";

function loadCookiePrefs() {
  try {
    const raw = localStorage.getItem(COOKIE_PREF_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Ignore storage errors
  }
  return { analytics: true, personalization: true };
}

function CookiePolicy() {
  const [prefs, setPrefs] = useState(loadCookiePrefs);
  const [savedMsg, setSavedMsg] = useState("");

  const persistPrefs = (nextPrefs, label) => {
    setPrefs(nextPrefs);
    try {
      localStorage.setItem(COOKIE_PREF_KEY, JSON.stringify(nextPrefs));
    } catch {
      // Ignore storage errors
    }
    setSavedMsg(label);
    setTimeout(() => setSavedMsg(""), 3000);
  };

  const currentTheme =
    typeof document !== "undefined"
      ? document.documentElement.getAttribute("data-theme") || "light"
      : "light";

  const storagePreview = JSON.stringify(
    {
      essentialAuth: "active (JWT + Session)",
      theme: currentTheme,
      preferences: prefs,
    },
    null,
    2
  );

  return (
    <main className="lp-shell">
      <section className="lp-hero">
        <div className="lp-hero-grid-bg" />
        <div className="lp-hero-inner">
          <div>
            <span className="lp-kicker">
              <Cookie size={15} /> Security &amp; Privacy
            </span>
            <h1>Cookie Policy</h1>
            <p className="lp-hero-sub">
              Control how SmartTravels uses essential session storage, theme
              memory, and lightweight performance analytics.
            </p>
          </div>
          <div className="lp-hero-summary">
            <div className="lp-hero-summary-title">Your Current Consent</div>
            <div className="lp-hero-stat-list">
              <div className="lp-hero-stat">
                <span>Essential Cookies</span>
                <strong>Always Active</strong>
              </div>
              <div className="lp-hero-stat">
                <span>Personalization</span>
                <strong>{prefs.personalization ? "Enabled" : "Disabled"}</strong>
              </div>
              <div className="lp-hero-stat">
                <span>Analytics</span>
                <strong>{prefs.analytics ? "Enabled" : "Disabled"}</strong>
              </div>
              <div className="lp-hero-stat">
                <span>Ad Tracking</span>
                <strong>None</strong>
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
          <Link to="/security" className="lp-tab">
            <Lock size={15} /> Data Security
          </Link>
          <Link to="/cookie-policy" className="lp-tab active">
            <Cookie size={15} /> Cookie Policy
          </Link>
        </nav>
      </div>

      <div className="lp-body">
        <aside className="lp-sidebar">
          <div className="lp-toc">
            <p className="lp-toc-title">On This Page</p>
            <div className="lp-toc-list">
              <a href="#consent-center" className="lp-toc-item">
                Consent Center
              </a>
              <a href="#storage-inspector" className="lp-toc-item">
                Live Storage Preview
              </a>
            </div>
          </div>
          <div className="lp-side-note">
            <strong>Zero Third-Party Ads</strong>
            SmartTravels does not load external advertising cookies or
            cross-site tracking scripts.
          </div>
        </aside>

        <div className="lp-main">
          <section id="consent-center" className="lp-block">
            <h2>Manage Cookie Preferences</h2>
            <p className="lp-block-lead">
              Toggle optional storage categories below. Your preferences are
              saved immediately in your browser.
            </p>

            <div className="lp-cookie-row">
              <div>
                <h4>Essential Session &amp; Checkout</h4>
                <p>Required for login authentication, bookings, and security.</p>
              </div>
              <button
                type="button"
                className="lp-switch on"
                disabled
                aria-label="Essential cookies always active"
              />
            </div>

            <div className="lp-cookie-row">
              <div>
                <h4>Personalization &amp; Theme Memory</h4>
                <p>Remembers light/dark mode and custom itinerary drafts.</p>
              </div>
              <button
                type="button"
                className={`lp-switch ${prefs.personalization ? "on" : ""}`}
                onClick={() =>
                  setPrefs((p) => ({ ...p, personalization: !p.personalization }))
                }
                aria-pressed={prefs.personalization}
                aria-label="Toggle personalization cookies"
              />
            </div>

            <div className="lp-cookie-row">
              <div>
                <h4>Performance Analytics</h4>
                <p>Measures search speed and page load responsiveness.</p>
              </div>
              <button
                type="button"
                className={`lp-switch ${prefs.analytics ? "on" : ""}`}
                onClick={() =>
                  setPrefs((p) => ({ ...p, analytics: !p.analytics }))
                }
                aria-pressed={prefs.analytics}
                aria-label="Toggle analytics cookies"
              />
            </div>

            <div className="lp-btn-row">
              <button
                type="button"
                className="lp-btn primary"
                onClick={() => persistPrefs(prefs, "Preferences saved!")}
              >
                <Check size={15} /> Save Preferences
              </button>
              <button
                type="button"
                className="lp-btn"
                onClick={() =>
                  persistPrefs(
                    { analytics: true, personalization: true },
                    "All optional cookies accepted!"
                  )
                }
              >
                Accept All
              </button>
              <button
                type="button"
                className="lp-btn"
                onClick={() =>
                  persistPrefs(
                    { analytics: false, personalization: false },
                    "Essential-only mode saved!"
                  )
                }
              >
                <RotateCcw size={14} /> Essential Only
              </button>
              {savedMsg && <span className="lp-saved-tag">{savedMsg}</span>}
            </div>
          </section>

          <section id="storage-inspector" className="lp-block">
            <h2>Live Storage Preview</h2>
            <p className="lp-block-lead">
              A transparent look at the consent state stored locally in your
              browser:
            </p>
            <pre className="lp-code-box">{storagePreview}</pre>
          </section>
        </div>
      </div>
    </main>
  );
}

export default CookiePolicy;

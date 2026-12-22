import React from "react";
import { Link } from "react-router-dom";
import { MapPin, Phone, Mail } from "lucide-react";
import "./Footer.css";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">

        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <span className="footer-logo-icon">
              <img
                src="/logo.png"
                alt="SmartTravels logo"
                className="footer-logo-img"
              />
            </span>
            Smart<span>Travels</span>
          </Link>

          <p>
            Discover beautiful destinations, plan unforgettable journeys,
            and make every trip a memorable experience.
          </p>

          <div className="footer-socials">
            <a href="https://www.facebook.com/" target="_blank" rel="noreferrer">
              f
            </a>
            <a href="https://www.instagram.com/" target="_blank" rel="noreferrer">
              ◎
            </a>
            <a href="https://twitter.com/" target="_blank" rel="noreferrer">
              𝕏
            </a>
          </div>
        </div>

        <div className="footer-column">
          <h3>Explore</h3>
          <Link to="/">Home</Link>
          <Link to="/destinations">Destinations</Link>
          <Link to="/packages">Tour Packages</Link>
          <Link to="/planner">Trip Planner</Link>
          <Link to="/itinerary-builder">Itinerary Builder</Link>
        </div>

        <div className="footer-column">
          <h3>Security &amp; Privacy</h3>
          <Link to="/privacy-policy">Privacy Policy</Link>
          <Link to="/terms">Terms &amp; Conditions</Link>
          <Link to="/security">Data Security</Link>
          <Link to="/cookie-policy">Cookie Policy</Link>
        </div>

        <div className="footer-column footer-contact">
          <h3>Contact Us</h3>
          <p><MapPin size={17} /> Surat, Gujarat, India</p>
          <p><Phone size={17} /> +91 98765 43210</p>
          <p><Mail size={17} /> support@smarttravels.com</p>
        </div>

      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} SmartTravels. All rights reserved.</p>
        <p>Made for travellers, with passion.</p>
      </div>
    </footer>
  );
}

export default Footer;

import React from "react";
import { Link } from "react-router-dom";
import "./Footer.css";

function Footer() {
  return (
    <footer className="planner-footer">
      <div className="container">
        <div className="row g-4">
          <div className="col-12 col-md-6 col-lg-4">
            <h3 className="footer-logo">
              ✈ Travel<span>Planner</span>
            </h3>

            <p>
              Discover beautiful destinations, explore exciting tour
              packages, and plan your next unforgettable journey.
            </p>
          </div>

          <div className="col-6 col-md-3 col-lg-2">
            <h5>Quick Links</h5>
            <Link to="/">Home</Link>
            <Link to="/explore">Destinations</Link>
            <Link to="/packages">Packages</Link>
          </div>

          <div className="col-6 col-md-3 col-lg-2">
            <h5>Account</h5>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
            <Link to="/profile">My Profile</Link>
          </div>

          <div className="col-12 col-lg-4">
            <h5>Contact</h5>
            <p>Email: support@travelplanner.com</p>
            <p>Phone: +91 98765 43210</p>
            <p>Location: India</p>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} TravelPlanner. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;

import React from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "./Navbar.css";

function Navbar() {
  return (
    <nav className="navbar navbar-expand-lg aviora-navbar">
      <div className="container-fluid px-4 px-lg-5">

        {/* Logo */}
        <a className="navbar-brand aviora-logo" href="/">
          <img
            src="/logo.png"
            alt="Smart Travels Logo"
            className="aviora-logo-img"
          />
          <div className="aviora-logo-text">
            <span>Smart</span>
            <small>TRAVELS</small>
          </div>
        </a>

        {/* Mobile Toggle */}
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarContent"
          aria-controls="navbarContent"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Navbar Links */}
        <div
          className="collapse navbar-collapse"
          id="navbarContent"
        >
          <ul className="navbar-nav mx-auto mb-2 mb-lg-0">

            <li className="nav-item">
              <a className="nav-link active" href="/">
                Home
              </a>
            </li>

            <li className="nav-item">
              <a className="nav-link" href="/explore">
                Explore Destinations
              </a>
            </li>

            <li className="nav-item">
              <a className="nav-link" href="/packages">
                Tour Packages
              </a>
            </li>

            <li className="nav-item">
              <a className="nav-link" href="/itinerary-builder">
                Itinerary Builder
              </a>
            </li>

            <li className="nav-item">
              <a className="nav-link" href="/contact">
                Contact Us
              </a>
            </li>

          </ul>

          {/* Login Button */}
          <div className="navbar-actions">
            <a href="/login" className="login-btn">
              Login
            </a>

            <a href="/register" className="signup-btn">
              Sign Up
            </a>
          </div>

        </div>
      </div>
    </nav>
  );
}

export default Navbar;

import React from "react";
import { Link } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "./Navbar.css";

function Navbar() {
  return (
    <nav className="navbar navbar-expand-lg aviora-navbar planner-navbar">
      <div className="container">

        {/* Logo */}
        <Link className="navbar-brand aviora-logo" to="/">
          <img
            src="/logo.png"
            alt="Smart Travels Logo"
            className="aviora-logo-img"
          />
          <div className="aviora-logo-text">
            <span>Smart</span>
            <small>TRAVELS</small>
          </div>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#plannerNavbar"
          aria-controls="plannerNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="plannerNavbar">
          <ul className="navbar-nav ms-auto align-items-lg-center">

            <li className="nav-item">
              <Link className="nav-link" to="/">
                Home
              </Link>
            </li>

            <li className="nav-item">
              <Link className="nav-link" to="/destinations">
                Destinations
              </Link>
            </li>

            <li className="nav-item">
              <Link className="nav-link" to="/packages">
                Packages
              </Link>
            </li>

            <li className="nav-item">
              <Link className="nav-link" to="/itinerary-builder">
                Itinerary Builder
              </Link>
            </li>

            <li className="nav-item">
              <Link className="nav-link" to="/login">
                Login
              </Link>
            </li>

            <li className="nav-item ms-lg-2">
              <Link className="signup-btn" to="/register">
                Sign Up
              </Link>
            </li>

          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;

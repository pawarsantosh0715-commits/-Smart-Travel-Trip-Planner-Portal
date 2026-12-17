<<<<<<< HEAD

import React, { useEffect, useState } from "react";
=======
import React, { useEffect, useRef, useState } from "react";
>>>>>>> 447b65d374369dd1af9f4e3eabb1b2bc0256ab5e
import { Link, NavLink } from "react-router-dom";
import { Menu, X, Sun, Moon } from "lucide-react";
import "./Navbar.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
<<<<<<< HEAD
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("theme") === "dark"
  );

  useEffect(() => {
    const theme = darkMode ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [darkMode]);
=======
  const navRef = useRef(null);
>>>>>>> 447b65d374369dd1af9f4e3eabb1b2bc0256ab5e

  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
    };

    const handleClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [menuOpen]);

  return (
    <nav className="navbar" ref={navRef}>
      <Link to="/" className="navbar-logo" onClick={closeMenu}>
<<<<<<< HEAD
        <img
          src="/logo.png"
          alt="SmartTravels Logo"
          style={{ height: "34px", width: "auto", objectFit: "contain" }}
        />
        <span>Smart<span className="logo-highlight">Travels</span></span>
=======
        <span className="logo-icon">
          <Plane size={23} />
        </span>
        <span>
          Smart<span className="logo-highlight">Travels</span>
        </span>
>>>>>>> 447b65d374369dd1af9f4e3eabb1b2bc0256ab5e
      </Link>

      <button
        type="button"
        className="menu-toggle"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-label="Toggle menu"
        aria-expanded={menuOpen}
        aria-controls="primary-navigation"
      >
        {menuOpen ? <X size={25} /> : <Menu size={25} />}
      </button>

      <div
        id="primary-navigation"
        className={`navbar-menu ${menuOpen ? "active" : ""}`}
      >
        <div className="navbar-links">
          <NavLink to="/" end onClick={closeMenu}>
            Home
          </NavLink>
          <NavLink to="/destinations" onClick={closeMenu}>
            Destinations
          </NavLink>
          <NavLink to="/packages" onClick={closeMenu}>
            Packages
          </NavLink>
          <NavLink to="/planner" onClick={closeMenu}>
            Trip Planner
          </NavLink>
          <NavLink to="/itinerary-builder" onClick={closeMenu}>
            Itinerary Builder
          </NavLink>
        </div>

        <div className="navbar-actions">
          <Link to="/login" className="navbar-login" onClick={closeMenu}>
            Login
          </Link>
          <Link to="/register" className="navbar-register" onClick={closeMenu}>
            Get Started
          </Link>
          <button
            type="button"
            className={`theme-toggle ${darkMode ? "is-dark" : ""}`}
            onClick={() => setDarkMode((prev) => !prev)}
            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            title={darkMode ? "Light mode" : "Dark mode"}
          >
            <span className="theme-toggle-thumb">
              {darkMode ? (
                <Moon size={13} fill="currentColor" strokeWidth={1.5} />
              ) : (
                <Sun size={13} fill="currentColor" strokeWidth={2} />
              )}
            </span>
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;

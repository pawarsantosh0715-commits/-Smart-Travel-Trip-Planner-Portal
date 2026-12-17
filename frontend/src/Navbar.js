
import React, { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X, Sun, Moon } from "lucide-react";
import "./Navbar.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("theme") === "dark"
  );

  useEffect(() => {
    const theme = darkMode ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [darkMode]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-logo" onClick={closeMenu}>
        <img
          src="/logo.png"
          alt="SmartTravels Logo"
          style={{ height: "34px", width: "auto", objectFit: "contain" }}
        />
        <span>Smart<span className="logo-highlight">Travels</span></span>
      </Link>

      <button
        className="menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle menu"
      >
        {menuOpen ? <X size={25} /> : <Menu size={25} />}
      </button>

      <div className={`navbar-menu ${menuOpen ? "active" : ""}`}>
        <div className="navbar-links">
          <NavLink to="/" onClick={closeMenu}>Home</NavLink>
          <NavLink to="/destinations" onClick={closeMenu}>Destinations</NavLink>
          <NavLink to="/packages" onClick={closeMenu}>Packages</NavLink>
          <NavLink to="/planner" onClick={closeMenu}>Trip Planner</NavLink>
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

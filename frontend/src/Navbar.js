import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X, Sun, Moon, LogOut, ChevronDown, LayoutDashboard, Shield, Settings } from "lucide-react";
import { useAuth } from "./context/AuthContext";
import "./Navbar.css";

function getInitials(name) {
  if (!name) return "U";
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("theme") === "dark"
  );
  const navRef = useRef(null);

  const closeMenu = () => {
    setMenuOpen(false);
    setProfileOpen(false);
  };

  useEffect(() => {
    const theme = darkMode ? "dark" : "light";
    if (document.documentElement.getAttribute("data-theme") !== theme) {
      document.documentElement.setAttribute("data-theme", theme);
    }
    localStorage.setItem("theme", theme);
    window.dispatchEvent(new CustomEvent("themechange", { detail: theme }));
  }, [darkMode]);

  useEffect(() => {
    const handleThemeChange = (e) => {
      const nextDark = (e?.detail || document.documentElement.getAttribute("data-theme")) === "dark";
      setDarkMode((prev) => (prev === nextDark ? prev : nextDark));
    };
    window.addEventListener("themechange", handleThemeChange);
    return () => window.removeEventListener("themechange", handleThemeChange);
  }, []);

  useEffect(() => {
    if (!menuOpen && !profileOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setProfileOpen(false);
      }
    };

    const handleClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setMenuOpen(false);
        setProfileOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [menuOpen, profileOpen]);

  return (
    <nav className="navbar" ref={navRef}>
      <Link to="/" className="navbar-logo" onClick={closeMenu}>
        <img
          src="/logo.png"
          alt="SmartTravels Logo"
          style={{ height: "34px", width: "auto", objectFit: "contain" }}
        />
        <span>
          Smart<span className="logo-highlight">Travels</span>
        </span>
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
          {isAuthenticated && user ? (
            <div className="profile-menu-wrap">
              <button
                type="button"
                className="profile-trigger"
                onClick={() => setProfileOpen((prev) => !prev)}
                aria-expanded={profileOpen}
                aria-label="Open profile menu"
              >
                <span className="profile-avatar">
                  {user.profileImage ? (
                    <img
                      src={user.profileImage}
                      alt={user.fullName || "Profile"}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        borderRadius: "50%",
                        display: "block",
                      }}
                    />
                  ) : (
                    getInitials(user.fullName)
                  )}
                </span>
                <span className="profile-label">Profile</span>
                <ChevronDown size={14} />
              </button>

              {profileOpen && (
                <div className="profile-dropdown">
                  <div className="profile-dropdown-header">
                    <strong>{user.fullName}</strong>
                    <small>{user.email}</small>
                    <span className="profile-role-badge">
                      {user.role === "admin" ? "Admin" : "Traveler"}
                    </span>
                  </div>
                  <Link
                    to="/dashboard"
                    className="profile-menu-item"
                    onClick={closeMenu}
                  >
                    <LayoutDashboard size={15} /> Dashboard
                  </Link>
                  <Link
                    to="/settings"
                    className="profile-menu-item"
                    onClick={closeMenu}
                  >
                    <Settings size={15} /> Settings
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="profile-menu-item"
                      onClick={closeMenu}
                    >
                      <Shield size={15} /> Admin Console
                    </Link>
                  )}
                  <button
                    type="button"
                    className="profile-logout-btn"
                    onClick={() => {
                      closeMenu();
                      logout();
                      navigate("/login");
                    }}
                  >
                    <LogOut size={15} /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="navbar-login" onClick={closeMenu}>
                Login
              </Link>
              <Link to="/register" className="navbar-register" onClick={closeMenu}>
                Get Started
              </Link>
            </>
          )}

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

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, User, Shield } from "lucide-react";
import "./Login.css";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000";

function Register() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    role: "customer",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: formData.name,
          email: formData.email,
          phone: formData.phone || undefined,
          role: formData.role,
          password: formData.password,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      window.dispatchEvent(new Event("auth-change"));
      navigate("/");
    } catch (err) {
      setError(err.message || "Unable to register. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-compact">
        <Link to="/" className="auth-back-link">
          <ArrowLeft size={15} /> Go to Dashboard
        </Link>

        <div className="auth-heading">
          <div className="auth-brand-row">
            <img src="/logo.png" alt="SmartTravels Logo" className="auth-logo-img" />
            <span className="auth-brand">
              Smart<span>Travels</span>
            </span>
          </div>
          <h1 className="auth-subtitle">Create Your Account</h1>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="role-switcher" role="group" aria-label="Select role">
            <button
              type="button"
              className={`role-pill ${formData.role === "customer" ? "active" : ""}`}
              onClick={() => setFormData((prev) => ({ ...prev, role: "customer" }))}
            >
              <User size={15} /> Traveler
            </button>
            <button
              type="button"
              className={`role-pill ${formData.role === "admin" ? "active" : ""}`}
              onClick={() => setFormData((prev) => ({ ...prev, role: "admin" }))}
            >
              <Shield size={15} /> Admin
            </button>
          </div>

          <input
            type="text"
            name="name"
            className="auth-plain-input"
            placeholder="Full Name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <input
            type="email"
            name="email"
            className="auth-plain-input"
            placeholder="Email Address"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <input
            type="tel"
            name="phone"
            className="auth-plain-input"
            placeholder="Phone Number (Optional)"
            value={formData.phone}
            onChange={handleChange}
            maxLength={15}
          />

          <div className="auth-input-wrap">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              minLength="6"
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>

          <input
            type="password"
            name="confirmPassword"
            className="auth-plain-input"
            placeholder="Confirm Password"
            value={formData.confirmPassword}
            onChange={handleChange}
            minLength="6"
            required
          />

          <label className="remember-option" style={{ fontSize: "12px", marginTop: "2px" }}>
            <input type="checkbox" required />
            <span>I agree to the Terms &amp; Conditions.</span>
          </label>

          {error && <p className="auth-error">{error}</p>}

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;

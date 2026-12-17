import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Mail, Lock, Eye, EyeOff, Plane } from "lucide-react";
import { useAuth } from "./context/AuthContext";
import "./Register.css";

function Register() {
  const { register, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "customer",
  });

  useEffect(() => {
    if (isAuthenticated) {
      navigate(user?.role === "admin" ? "/admin" : "/dashboard", {
        replace: true,
      });
    }
  }, [isAuthenticated, navigate, user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    setSubmitting(true);
    try {
      const createdUser = await register({
        fullName: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role,
      });
      navigate(createdUser.role === "admin" ? "/admin" : "/dashboard", {
        replace: true,
      });
    } catch (err) {
      setError(err.message || "Could not create account.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-decoration register-decoration-one"></div>
      <div className="register-decoration register-decoration-two"></div>

      <div className="register-card">
        <div className="register-heading">
          <div className="register-icon"><Plane size={27} /></div>
          <div className="register-brand">
            Smart<span>Travels</span>
          </div>
          <p className="register-tagline">START YOUR JOURNEY</p>
          <h1>Create Your <span>Account.</span></h1>
          <p>Join SmartTravels and turn your travel dreams into memories.</p>
        </div>

        <form className="register-form" onSubmit={handleSubmit}>
          {error && (
            <div
              role="alert"
              style={{
                background: "#fef2f2",
                color: "#991b1b",
                border: "1px solid #fecaca",
                borderRadius: "10px",
                padding: "10px 12px",
                fontSize: "13px",
                marginBottom: "14px",
              }}
            >
              {error}
            </div>
          )}

          <label>Full Name</label>
          <div className="register-input-wrap">
            <User size={19} />
            <input
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <label>Email Address</label>
          <div className="register-input-wrap">
            <Mail size={19} />
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <label>Account Role</label>
          <div className="register-input-wrap">
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              style={{
                width: "100%",
                border: "none",
                background: "transparent",
                outline: "none",
                color: "inherit",
                fontSize: "14px",
              }}
            >
              <option value="customer">Traveler (Customer)</option>
              <option value="admin">Portal Admin</option>
            </select>
          </div>

          <label>Password</label>
          <div className="register-input-wrap">
            <Lock size={19} />
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Create a password"
              value={formData.password}
              onChange={handleChange}
              minLength="6"
              required
            />
            <button
              type="button"
              className="register-password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>

          <label>Confirm Password</label>
          <div className="register-input-wrap">
            <Lock size={19} />
            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm your password"
              value={formData.confirmPassword}
              onChange={handleChange}
              minLength="6"
              required
            />
          </div>

          <label className="register-terms">
            <input type="checkbox" required />
            <span>I agree to the Terms &amp; Conditions.</span>
          </label>

          <button type="submit" className="register-submit" disabled={submitting}>
            {submitting ? "Creating Account..." : "Create My Account"}
          </button>
        </form>

        <p className="register-switch">
          Already have an account? <Link to="/login">Login Here</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;

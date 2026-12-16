
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Register.css";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            fullName: formData.fullName.trim(),
            email: formData.email.trim().toLowerCase(),
            password: formData.password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      alert("Account created successfully! Please login.");
      navigate("/login");

    } catch (err) {
      setError(err.message || "Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-visual">
        <div className="visual-overlay"></div>

        <Link to="/" className="register-brand">
          <span className="brand-symbol">✦</span>
          Smart<span>Travel</span>
        </Link>

        <div className="visual-content">
          <span className="visual-tag">YOUR JOURNEY STARTS HERE</span>
          <h1>Discover the world, one journey at a time.</h1>
          <p>
            Create your account and start planning unforgettable
            travel experiences with us.
          </p>
          <div className="visual-bottom">
            <span>✈ Explore more. Experience more.</span>
          </div>
        </div>
      </div>

      <div className="register-form-side">
        <div className="register-form-wrapper">
          <Link to="/" className="mobile-brand">
            ✦ SmartTravel
          </Link>

          <div className="register-heading">
            <span className="form-eyebrow">JOIN OUR COMMUNITY</span>
            <h2>Create your account</h2>
            <p>Start your next adventure with Smart Travel.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="register-field">
              <label>Full Name</label>
              <input
                type="text"
                name="fullName"
                placeholder="Enter your full name"
                value={formData.fullName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="register-field">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="register-field">
              <label>Password</label>
              <div className="password-box">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="password-toggle"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="register-field">
              <label>Confirm Password</label>
              <div className="password-box">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Re-enter your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  className="password-toggle"
                >
                  {showConfirmPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {error && <div className="register-error">{error}</div>}

            <button
              type="submit"
              className="register-submit"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <div className="register-login">
            Already have an account?
            <Link to="/login"> Sign In</Link>
          </div>

          <div className="register-terms">
            By creating an account, you agree to our
            <span> Terms of Service </span>and
            <span> Privacy Policy.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;

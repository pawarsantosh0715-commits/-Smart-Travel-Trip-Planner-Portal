import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, RefreshCw, User, Shield } from "lucide-react";
import "./Login.css";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000";

function generateCaptcha() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function Login() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [captchaCode, setCaptchaCode] = useState(() => generateCaptcha());
  const [captchaInput, setCaptchaInput] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    role: "customer",
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const refreshCaptcha = () => {
    setCaptchaCode(generateCaptcha());
    setCaptchaInput("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (captchaInput.trim().toUpperCase() !== captchaCode) {
      setError("Invalid captcha code. Please try again.");
      refreshCaptcha();
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          ...(formData.role ? { role: formData.role } : {}),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      window.dispatchEvent(new Event("auth-change"));
      navigate("/");
    } catch (err) {
      setError(err.message || "Unable to login. Please try again.");
      refreshCaptcha();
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
          <h1 className="auth-subtitle">Login to Your Account</h1>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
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
            type="email"
            name="email"
            className="auth-plain-input"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <div className="auth-input-wrap">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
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

          <div className="captcha-header">
            <span>CAPTCHA VERIFICATION</span>
            <small>Case-insensitive</small>
          </div>

          <div className="captcha-row">
            <div className="captcha-box" aria-label="Captcha code">
              {captchaCode.split("").join(" ")}
            </div>
            <button
              type="button"
              className="captcha-refresh"
              onClick={refreshCaptcha}
              aria-label="Refresh captcha"
            >
              <RefreshCw size={16} />
            </button>
          </div>

          <input
            type="text"
            className="auth-plain-input"
            placeholder="ENTER CAPTCHA CODE ABOVE"
            value={captchaInput}
            onChange={(e) => setCaptchaInput(e.target.value)}
            required
          />

          {error && <p className="auth-error">{error}</p>}

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account? <Link to="/register">Register here</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;

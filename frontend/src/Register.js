
import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  User, Mail, Lock, Eye, EyeOff, Plane
} from "lucide-react";
import "./Register.css";

function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    // Connect your registration API here.
    console.log("Registration data:", formData);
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
            <span>I agree to the Terms & Conditions.</span>
          </label>

          <button type="submit" className="register-submit">
            Create My Account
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

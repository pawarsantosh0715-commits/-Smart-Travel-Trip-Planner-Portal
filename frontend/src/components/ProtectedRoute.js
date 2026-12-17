import React from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ allowedRoles, children }) {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-card" style={{ textAlign: "center" }}>
          <h2>Verifying session...</h2>
          <p>Please wait while we check your authentication status.</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (
    Array.isArray(allowedRoles) &&
    allowedRoles.length > 0 &&
    !allowedRoles.includes(user?.role)
  ) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-card" style={{ textAlign: "center" }}>
          <span className="dashboard-badge">403 · RESTRICTED</span>
          <h2>Admin Access Required</h2>
          <p>
            Your account ({user?.email}) does not have permission to view this
            admin screen.
          </p>
          <div style={{ marginTop: "18px" }}>
            <Link to="/dashboard" className="dashboard-primary-btn">
              Go to My Trip Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}

export default ProtectedRoute;

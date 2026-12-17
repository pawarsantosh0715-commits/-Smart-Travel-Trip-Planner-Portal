import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, Layers, Package } from "lucide-react";
import { useAuth } from "./context/AuthContext";
import { fetchDestinations } from "./api/destinationsApi";
import "./Dashboard.css";

const API_BASE_URL = (process.env.REACT_APP_API_URL || "").replace(/\/$/, "");

function AdminDashboard() {
  const { user, token } = useAuth();
  const [destinations, setDestinations] = useState([]);
  const [adminVerified, setAdminVerified] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    Promise.all([
      fetch(`${API_BASE_URL}/api/auth/admin-check`, {
        headers: { Authorization: `Bearer ${token}` },
        signal: controller.signal,
      }).then((r) => (r.ok ? r.json() : Promise.reject(new Error("Unauthorized")))),
      fetchDestinations({}, { signal: controller.signal }),
    ])
      .then(([adminRes, catalogRes]) => {
        setAdminVerified(Boolean(adminRes?.ok));
        setDestinations(
          Array.isArray(catalogRes?.destinations) ? catalogRes.destinations : []
        );
        setLoading(false);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [token]);

  const totalPackages = destinations.reduce(
    (sum, d) => sum + (d.package_count || 0),
    0
  );

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        <div className="dashboard-header-card">
          <div>
            <span className="dashboard-badge">ADMIN CONSOLE</span>
            <h1>Portal Administration</h1>
            <p>
              Signed in as {user?.fullName} ({user?.email}) ·{" "}
              {adminVerified ? "Admin Token Verified" : "Checking Admin Access"}
            </p>
          </div>

          <div className="dashboard-actions">
            <Link to="/dashboard" className="dashboard-secondary-btn">
              User Dashboard
            </Link>
            <Link to="/packages" className="dashboard-primary-btn">
              View Public Catalog
            </Link>
          </div>
        </div>

        <div className="dashboard-grid">
          <div className="dashboard-stat-card">
            <span>
              <ShieldCheck size={15} /> Role Guard
            </span>
            <strong>{adminVerified ? "Verified Admin" : "Admin"}</strong>
          </div>
          <div className="dashboard-stat-card">
            <span>
              <Layers size={15} /> Active Destinations
            </span>
            <strong>{loading ? "..." : destinations.length}</strong>
          </div>
          <div className="dashboard-stat-card">
            <span>
              <Package size={15} /> Total Packages
            </span>
            <strong>{loading ? "..." : totalPackages}</strong>
          </div>
        </div>

        <div className="dashboard-card">
          <div className="dashboard-section-head">
            <h2>Destination &amp; Package Catalog Overview</h2>
          </div>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Destination</th>
                  <th>Location</th>
                  <th>Category</th>
                  <th>Packages</th>
                  <th>Starting Price</th>
                </tr>
              </thead>
              <tbody>
                {destinations.map((dest) => (
                  <tr key={dest.destination_id}>
                    <td>
                      <strong>{dest.name}</strong>
                    </td>
                    <td>
                      {dest.city}, {dest.country}
                    </td>
                    <td>{dest.category}</td>
                    <td>{dest.package_count}</td>
                    <td>${dest.starting_price.toLocaleString("en-US")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;

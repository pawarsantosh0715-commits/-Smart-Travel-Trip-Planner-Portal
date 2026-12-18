import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Clock,
  Globe,
  Monitor,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserCheck,
} from "lucide-react";
import { useAuth } from "./context/AuthContext";
import { fetchSessions, revokeSessionRequest } from "./api/authApi";
import "./Settings.css";

function formatDateTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function summarizeUserAgent(ua) {
  if (!ua) return "Unknown Device";
  let browser = "Browser";
  if (ua.includes("Edg/")) browser = "Microsoft Edge";
  else if (ua.includes("Chrome/")) browser = "Google Chrome";
  else if (ua.includes("Firefox/")) browser = "Mozilla Firefox";
  else if (ua.includes("Safari/") && !ua.includes("Chrome/")) browser = "Safari";

  let os = "Unknown OS";
  if (ua.includes("Windows")) os = "Windows";
  else if (ua.includes("Mac OS")) os = "macOS";
  else if (ua.includes("Android")) os = "Android";
  else if (ua.includes("iPhone") || ua.includes("iPad")) os = "iOS";
  else if (ua.includes("Linux")) os = "Linux";

  return `${browser} · ${os}`;
}

function Settings() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [sessions, setSessions] = useState([]);
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revokingId, setRevokingId] = useState(null);

  const loadSessions = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const data = await fetchSessions(token);
      setSessions(Array.isArray(data.sessions) ? data.sessions : []);
      setCurrentSessionId(data.currentSessionId || null);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        logout();
        navigate("/login", { replace: true });
        return;
      }
      setError(err.message || "Unable to load sessions.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const handleRevoke = async (sessionId) => {
    setRevokingId(sessionId);
    setError("");
    try {
      await revokeSessionRequest(token, sessionId);
      if (sessionId === currentSessionId) {
        logout();
        navigate("/login", { replace: true });
        return;
      }
      setSessions((prev) =>
        prev.map((item) =>
          item.sessionId === sessionId
            ? { ...item, isActive: false, loggedOutAt: new Date().toISOString() }
            : item
        )
      );
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        logout();
        navigate("/login", { replace: true });
        return;
      }
      setError(err.message || "Could not end session.");
    } finally {
      setRevokingId(null);
    }
  };

  return (
    <div className="settings-page">
      <div className="settings-container">
        <div className="settings-header-card">
          <div>
            <span className="settings-badge">ACCOUNT SETTINGS</span>
            <h1>Settings &amp; Login Sessions</h1>
            <p>
              View your stored login sessions with IP address and timestamp details.
            </p>
          </div>
          <button
            type="button"
            className="settings-refresh-btn"
            onClick={loadSessions}
            disabled={loading}
          >
            <RefreshCw size={15} className={loading ? "spin" : ""} />
            {loading ? "Refreshing..." : "Refresh Sessions"}
          </button>
        </div>

        <div className="settings-account-card">
          <div className="settings-account-item">
            <UserCheck size={18} />
            <div>
              <small>Account</small>
              <strong>{user?.fullName || "Traveler"}</strong>
            </div>
          </div>
          <div className="settings-account-item">
            <ShieldCheck size={18} />
            <div>
              <small>Email &amp; Role</small>
              <strong>
                {user?.email} ({user?.role === "admin" ? "Admin" : "Traveler"})
              </strong>
            </div>
          </div>
        </div>

        <div className="settings-sessions-card">
          <div className="settings-section-head">
            <h2>Stored Sessions</h2>
            <span className="settings-count">
              {sessions.length} {sessions.length === 1 ? "session" : "sessions"}
            </span>
          </div>

          {error && <p className="settings-error">{error}</p>}

          {loading ? (
            <div className="settings-empty">Loading session history...</div>
          ) : sessions.length === 0 ? (
            <div className="settings-empty">
              No stored sessions found yet. Log in again to record a new session.
            </div>
          ) : (
            <div className="settings-session-list">
              {sessions.map((session) => {
                const isCurrent = session.sessionId === currentSessionId;
                return (
                  <div
                    key={session.sessionId}
                    className={`settings-session-item ${
                      session.isActive ? "is-active" : "is-ended"
                    }`}
                  >
                    <div className="session-main">
                      <div className="session-top-row">
                        <span className="session-ip">
                          <Globe size={15} />
                          <strong>IP: {session.ipAddress || "Unknown"}</strong>
                        </span>
                        <div className="session-badges">
                          {isCurrent && (
                            <span className="session-pill current">Current</span>
                          )}
                          <span
                            className={`session-pill ${
                              session.isActive ? "active" : "ended"
                            }`}
                          >
                            {session.isActive ? "Active" : "Ended"}
                          </span>
                        </div>
                      </div>

                      <div className="session-meta">
                        <span>
                          <Clock size={14} /> Login Time:{" "}
                          <strong>{formatDateTime(session.loginAt)}</strong>
                        </span>
                        <span>
                          <Clock size={14} /> Last Active:{" "}
                          <strong>{formatDateTime(session.lastActiveAt)}</strong>
                        </span>
                        <span>
                          <Monitor size={14} />{" "}
                          {summarizeUserAgent(session.userAgent)}
                        </span>
                        {!session.isActive && session.loggedOutAt && (
                          <span>
                            Ended At:{" "}
                            <strong>{formatDateTime(session.loggedOutAt)}</strong>
                          </span>
                        )}
                      </div>
                    </div>

                    {session.isActive && (
                      <button
                        type="button"
                        className="session-revoke-btn"
                        onClick={() => handleRevoke(session.sessionId)}
                        disabled={revokingId === session.sessionId}
                      >
                        <Trash2 size={14} />
                        {revokingId === session.sessionId
                          ? "Ending..."
                          : isCurrent
                          ? "End & Logout"
                          : "End Session"}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Settings;

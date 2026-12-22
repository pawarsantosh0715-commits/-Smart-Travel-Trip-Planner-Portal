import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarCheck,
  Users,
  MapPin,
  Package as PackageIcon,
  ListChecks,
  Shield,
  Moon,
  Sun,
  Home,
  LogOut,
  RefreshCw,
  Plus,
  Pencil,
  Trash2,
  Search,
  IndianRupee,
  X,
  Eye,
} from "lucide-react";
import { useAuth } from "./context/AuthContext";
import {
  fetchAdminOverview,
  fetchAdminAccounts,
  createAdminAccount,
  updateAdminAccount,
  deleteAdminAccount,
  fetchAdminBookings,
  updateAdminBooking,
  deleteAdminBooking,
  fetchAdminDestinations,
  createAdminDestination,
  updateAdminDestination,
  deleteAdminDestination,
  fetchAdminPackages,
  createAdminPackage,
  updateAdminPackage,
  deleteAdminPackage,
  fetchAdminItineraries,
  updateAdminItinerary,
  deleteAdminItinerary,
  fetchAdminSessions,
  deleteAdminSession,
} from "./api/adminApi";
import "./AdminDashboard.css";

const NAV_ITEMS = [
  { id: "overview", label: "Dashboard", path: "/admin", icon: LayoutDashboard },
  { id: "bookings", label: "Manage Bookings", path: "/admin/bookings", icon: CalendarCheck },
  { id: "users", label: "Manage Users", path: "/admin/users", icon: Users },
  { id: "destinations", label: "Destinations", path: "/admin/destinations", icon: MapPin },
  { id: "packages", label: "Tour Packages", path: "/admin/packages", icon: PackageIcon },
  { id: "itineraries", label: "Itineraries", path: "/admin/itineraries", icon: ListChecks },
  { id: "sessions", label: "Login Sessions", path: "/admin/sessions", icon: Shield },
];

const VALID_TABS = new Set(NAV_ITEMS.map((item) => item.id));

function formatCurrency(val) {
  return `₹${Number(val || 0).toLocaleString("en-IN")}`;
}

function formatDate(val) {
  if (!val) return "-";
  return new Date(val).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function statusBadgeClass(status) {
  if (status === "Confirmed" || status === "Paid" || status === "admin") return "green";
  if (status === "Pending" || status === "Unpaid" || status === "Refund Requested") return "amber";
  if (status === "Cancelled" || status === "Refunded") return "red";
  return "blue";
}

function AdminDashboard() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const pathSegment = pathname.replace(/^\/admin\/?/, "").split("/")[0];
  const activeTab = VALID_TABS.has(pathSegment) ? pathSegment : "overview";

  const setActiveTab = useCallback(
    (tabId) => {
      const target = NAV_ITEMS.find((item) => item.id === tabId);
      navigate(target ? target.path : "/admin");
    },
    [navigate]
  );

  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("theme") === "dark"
  );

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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("all");

  // Data states
  const [overview, setOverview] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [packages, setPackages] = useState([]);
  const [itineraries, setItineraries] = useState([]);
  const [sessions, setSessions] = useState([]);

  // Modals
  const [modal, setModal] = useState(null); // { type, mode, data }
  const [confirmAction, setConfirmAction] = useState(null); // { kind: "cancel" | "refund", booking }
  const [formState, setFormState] = useState({});
  const [saving, setSaving] = useState(false);

  const loadTabData = useCallback(
    async (tab, { silent = false } = {}) => {
      if (!token) return;
      if (!silent) setLoading(true);
      setError("");
      try {
        if (tab === "overview") {
          const data = await fetchAdminOverview(token);
          setOverview(data);
        } else if (tab === "bookings") {
          const data = await fetchAdminBookings(token);
          setBookings(data.bookings || []);
        } else if (tab === "users") {
          const data = await fetchAdminAccounts(token);
          setAccounts(data.accounts || []);
        } else if (tab === "destinations") {
          const data = await fetchAdminDestinations(token);
          setDestinations(data.destinations || []);
        } else if (tab === "packages") {
          const [pkgData, destData] = await Promise.all([
            fetchAdminPackages(token),
            fetchAdminDestinations(token),
          ]);
          setPackages(pkgData.packages || []);
          setDestinations(destData.destinations || []);
        } else if (tab === "itineraries") {
          const data = await fetchAdminItineraries(token);
          setItineraries(data.itineraries || []);
        } else if (tab === "sessions") {
          const data = await fetchAdminSessions(token);
          setSessions(data.sessions || []);
        }
        setLastUpdated(new Date());
      } catch (err) {
        if (!silent) {
          setError(err.message || "Failed to load admin data");
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [token]
  );

  useEffect(() => {
    setSearchTerm("");
    loadTabData(activeTab);
    const interval = setInterval(() => {
      loadTabData(activeTab, { silent: true });
    }, 10000);
    return () => clearInterval(interval);
  }, [activeTab, loadTabData]);

  const showNotice = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(""), 3500);
  };

  const openModal = (type, mode, data = {}) => {
    setModal({ type, mode, data });
    if (type === "account") {
      setFormState({
        fullName: data.fullName || "",
        email: data.email || "",
        phone: data.phone || "",
        role: data.role || "customer",
        password: "",
      });
    } else if (type === "booking") {
      setFormState({
        bookingStatus: data.bookingStatus || "Confirmed",
        paymentStatus: data.paymentStatus || "Unpaid",
        hotelTier: data.hotelTier || "Standard",
        cabAddon: Boolean(data.cabAddon),
        totalAmount: data.totalAmount ?? 0,
        travelDate: data.travelDate ? String(data.travelDate).slice(0, 10) : "",
        specialRequests: data.specialRequests || "",
      });
    } else if (type === "destination") {
      setFormState({
        name: data.name || "",
        city: data.city || "",
        country: data.country || "",
        category: data.category || "City",
        description: data.description || "",
        bestTimeToVisit: data.bestTimeToVisit || "",
        imageUrl: data.imageUrl || "",
      });
    } else if (type === "package") {
      setFormState({
        destination: data.destination?._id || data.destination || destinations[0]?._id || "",
        title: data.title || "",
        description: data.description || "",
        durationDays: data.durationDays ?? 3,
        pricePerPerson: data.pricePerPerson ?? 9999,
        maxGroupSize: data.maxGroupSize ?? 20,
        isAvailable: data.isAvailable !== undefined ? Boolean(data.isAvailable) : true,
      });
    } else if (type === "itinerary") {
      setFormState({
        dayNumber: data.dayNumber ?? 1,
        activityTitle: data.activityTitle || "",
        activityDescription: data.activityDescription || "",
        mealIncluded: data.mealIncluded || "Breakfast",
        stayLocation: data.stayLocation || "",
      });
    }
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    if (!modal) return;
    setSaving(true);
    setError("");
    try {
      const { type, mode, data } = modal;
      if (type === "account") {
        if (mode === "create") {
          await createAdminAccount(token, formState);
          showNotice("Account created successfully");
        } else {
          const payload = { ...formState };
          if (!payload.password) delete payload.password;
          await updateAdminAccount(token, data._id, payload);
          showNotice("Account updated successfully");
        }
      } else if (type === "booking") {
        await updateAdminBooking(token, data._id, formState);
        showNotice("Booking updated successfully");
      } else if (type === "destination") {
        if (mode === "create") {
          await createAdminDestination(token, formState);
          showNotice("Destination created");
        } else {
          await updateAdminDestination(token, data._id, formState);
          showNotice("Destination updated");
        }
      } else if (type === "package") {
        if (mode === "create") {
          await createAdminPackage(token, formState);
          showNotice("Package created");
        } else {
          await updateAdminPackage(token, data._id, formState);
          showNotice("Package updated");
        }
      } else if (type === "itinerary") {
        await updateAdminItinerary(token, data._id, formState);
        showNotice("Itinerary updated");
      }
      setModal(null);
      await loadTabData(activeTab);
    } catch (err) {
      setError(err.message || "Operation failed");
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmBooking = async (booking) => {
    setError("");
    try {
      await updateAdminBooking(token, booking._id, {
        bookingStatus: "Confirmed",
      });
      showNotice(
        `Booking ${booking.bookingReference || booking._id} confirmed! User can now pay.`
      );
      await loadTabData(activeTab);
    } catch (err) {
      setError(err.message || "Failed to confirm booking");
    }
  };

  const handleApproveRefund = async (booking) => {
    setError("");
    setSaving(true);
    const total = Number(booking.totalAmount || 0);
    const refundAmt =
      booking.refundAmount || Math.max(0, total - Math.round(total * 0.01));
    try {
      await updateAdminBooking(token, booking._id, {
        paymentStatus: "Refunded",
      });
      showNotice(
        `Refund of ${formatCurrency(refundAmt)} approved for ${booking.bookingReference || booking._id
        }!`
      );
      setConfirmAction(null);
      await loadTabData(activeTab);
    } catch (err) {
      setError(err.message || "Could not approve refund");
    } finally {
      setSaving(false);
    }
  };

  const handleCancelBooking = async (booking) => {
    setError("");
    setSaving(true);
    try {
      await updateAdminBooking(token, booking._id, {
        bookingStatus: "Cancelled",
        ...(booking.paymentStatus === "Paid" ? { paymentStatus: "Refund Requested" } : {}),
      });
      showNotice(
        `Booking ${booking.bookingReference || booking._id} cancelled.`
      );
      setConfirmAction(null);
      await loadTabData(activeTab);
    } catch (err) {
      setError(err.message || "Failed to cancel booking");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (type, id, label) => {
    if (!window.confirm(`Delete ${label}? This action cannot be undone.`)) return;
    setError("");
    try {
      if (type === "account") await deleteAdminAccount(token, id);
      if (type === "booking") await deleteAdminBooking(token, id);
      if (type === "destination") await deleteAdminDestination(token, id);
      if (type === "package") await deleteAdminPackage(token, id);
      if (type === "itinerary") await deleteAdminItinerary(token, id);
      if (type === "session") await deleteAdminSession(token, id);
      showNotice(`${label} deleted`);
      await loadTabData(activeTab);
    } catch (err) {
      setError(err.message || "Delete failed");
    }
  };

  const filteredBookings = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return bookings.filter((b) => {
      if (bookingStatusFilter === "Refund Requested") {
        if (b.paymentStatus !== "Refund Requested") return false;
      } else if (
        bookingStatusFilter !== "all" &&
        b.bookingStatus !== bookingStatusFilter
      ) {
        return false;
      }
      return (
        !q ||
        (b.bookingReference || "").toLowerCase().includes(q) ||
        (b.user?.fullName || "").toLowerCase().includes(q) ||
        (b.user?.email || "").toLowerCase().includes(q) ||
        (b.package?.title || "").toLowerCase().includes(q) ||
        (b.bookingStatus || "").toLowerCase().includes(q)
      );
    });
  }, [bookings, searchTerm, bookingStatusFilter]);

  const filteredPackages = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return packages.filter(
      (p) =>
        !q ||
        (p.title || "").toLowerCase().includes(q) ||
        (p.destination?.name || "").toLowerCase().includes(q)
    );
  }, [packages, searchTerm]);

  const filteredAccounts = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return accounts.filter((acc) => {
      if (roleFilter !== "all" && acc.role !== roleFilter) return false;
      return (
        !q ||
        (acc.fullName || "").toLowerCase().includes(q) ||
        (acc.email || "").toLowerCase().includes(q) ||
        (acc.role || "").toLowerCase().includes(q)
      );
    });
  }, [accounts, searchTerm, roleFilter]);

  const stats = overview?.stats || {};

  return (
    <div className={`admin-shell ${darkMode ? "dark" : ""}`}>
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div>
          <div className="admin-brand">
            <div className="admin-brand-icon">
              <Shield size={20} />
            </div>
            <div>
              <strong>SmartTravels</strong>
              <span>ADMIN PANEL</span>
            </div>
          </div>

          <nav className="admin-nav">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`admin-nav-btn ${activeTab === item.id ? "active" : ""}`}
                  onClick={() => setActiveTab(item.id)}
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="admin-sidebar-footer">
          <button
            type="button"
            className="admin-dark-toggle"
            onClick={() => setDarkMode((d) => !d)}
          >
            <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {darkMode ? <Sun size={15} /> : <Moon size={15} />}
              Dark Mode
            </span>
            <span className={`admin-toggle-pill ${darkMode ? "on" : ""}`}>
              {darkMode ? "ON" : "OFF"}
            </span>
          </button>

          <Link to="/" className="admin-footer-link">
            <Home size={16} />
            <span>Website Home</span>
          </Link>

          <button
            type="button"
            className="admin-footer-link danger"
            onClick={async () => {
              await logout();
              navigate("/login");
            }}
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            <div className="admin-breadcrumb">
              Smart Travel Portal / Admin Panel / {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
            </div>
            <h1>
              {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
              <span className="ap-live-pill">
                <span className="ap-live-dot" /> Live
              </span>
            </h1>
            <p>
              {user?.fullName} ({user?.email})
              {lastUpdated ? ` · Updated ${lastUpdated.toLocaleTimeString()}` : ""}
            </p>
          </div>

          <div className="admin-topbar-actions">
            <button
              type="button"
              className="ap-btn"
              onClick={() => loadTabData(activeTab)}
            >
              <RefreshCw size={15} /> Refresh
            </button>
          </div>
        </div>

        {error && (
          <div className="ap-alert error">
            <span>{error}</span>
            <button type="button" className="ap-btn sm" onClick={() => setError("")}>
              <X size={14} />
            </button>
          </div>
        )}
        {notice && (
          <div className="ap-alert success">
            <span>{notice}</span>
          </div>
        )}

        {/* OVERVIEW TAB */}
        {activeTab === "overview" && (
          <>
            <div className="ap-kpi-grid">
              <div className="ap-kpi-card" onClick={() => setActiveTab("users")}>
                <div>
                  <div className="ap-kpi-label">Accounts</div>
                  <div className="ap-kpi-value">{loading ? "..." : stats.totalAccounts ?? 0}</div>
                  <div className="ap-kpi-sub blue">
                    {stats.totalUsers ?? 0} Users · {stats.totalAdmins ?? 0} Admins
                  </div>
                </div>
                <div className="ap-kpi-icon"><Users size={18} /></div>
              </div>

              <div className="ap-kpi-card" onClick={() => setActiveTab("bookings")}>
                <div>
                  <div className="ap-kpi-label">Bookings</div>
                  <div className="ap-kpi-value">{loading ? "..." : stats.totalBookings ?? 0}</div>
                  <div className="ap-kpi-sub amber">
                    {stats.pendingBookings ?? 0} Pending · {stats.confirmedBookings ?? 0} Confirmed
                  </div>
                </div>
                <div className="ap-kpi-icon"><CalendarCheck size={18} /></div>
              </div>

              <div className="ap-kpi-card" onClick={() => setActiveTab("bookings")}>
                <div>
                  <div className="ap-kpi-label">Revenue</div>
                  <div className="ap-kpi-value">{loading ? "..." : formatCurrency(stats.totalRevenue)}</div>
                  <div className="ap-kpi-sub green">{stats.paidBookings ?? 0} Paid</div>
                </div>
                <div className="ap-kpi-icon"><IndianRupee size={18} /></div>
              </div>

              <div className="ap-kpi-card" onClick={() => setActiveTab("packages")}>
                <div>
                  <div className="ap-kpi-label">Catalog</div>
                  <div className="ap-kpi-value">{loading ? "..." : stats.totalPackages ?? 0}</div>
                  <div className="ap-kpi-sub blue">{stats.totalDestinations ?? 0} Destinations</div>
                </div>
                <div className="ap-kpi-icon"><PackageIcon size={18} /></div>
              </div>
            </div>

            <div className="ap-two-col">
              <div className="ap-card">
                <div className="ap-card-head">
                  <h3>Recent Bookings</h3>
                  <button
                    type="button"
                    className="ap-btn sm"
                    onClick={() => setActiveTab("bookings")}
                  >
                    Manage →
                  </button>
                </div>
                {(overview?.recentBookings || []).length === 0 ? (
                  <p className="ap-card-desc" style={{ marginBottom: 0 }}>
                    No real bookings in database yet.
                  </p>
                ) : (
                  <div className="ap-table-wrap">
                    <table className="ap-table">
                      <thead>
                        <tr>
                          <th>Reference</th>
                          <th>Package</th>
                          <th>Guest</th>
                          <th>Amount</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(overview?.recentBookings || []).map((b) => (
                          <tr key={b._id}>
                            <td><strong>{b.bookingReference || String(b._id).slice(-6)}</strong></td>
                            <td>
                              <div>{b.package?.title || "-"}</div>
                              {b.cancellationReason && (
                                <small
                                  style={{
                                    display: "block",
                                    color: "#b91c1c",
                                    marginTop: 2,
                                    maxWidth: 240,
                                  }}
                                >
                                  Reason: {b.cancellationReason}
                                </small>
                              )}
                            </td>
                            <td>
                              {b.user?.fullName ||
                                b.travelerDetails?.fullName ||
                                b.travelers?.[0]?.fullName ||
                                "-"}
                            </td>
                            <td>{formatCurrency(b.totalAmount)}</td>
                            <td>
                              <span className={`ap-badge ${statusBadgeClass(b.bookingStatus)}`}>
                                {b.bookingStatus}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="ap-card">
                <div className="ap-card-head">
                  <h3>Users &amp; Admins</h3>
                  <button
                    type="button"
                    className="ap-btn sm"
                    onClick={() => setActiveTab("users")}
                  >
                    Manage →
                  </button>
                </div>
                <div className="ap-table-wrap">
                  <table className="ap-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Collection</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(overview?.recentAccounts || []).map((acc) => (
                        <tr key={acc._id}>
                          <td><strong>{acc.fullName}</strong></td>
                          <td>{acc.email}</td>
                          <td>
                            <span className={`ap-badge ${acc.role === "admin" ? "purple" : "blue"}`}>
                              {acc.role}
                            </span>
                          </td>
                          <td><code>{acc.collection}</code></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}

        {/* BOOKINGS TAB */}
        {activeTab === "bookings" && (
          <div className="ap-card">
            <div className="ap-toolbar">
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", flex: 1 }}>
                <div className="ap-search">
                  <Search size={16} />
                  <input
                    placeholder="Search reference, guest, package, status..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <select
                  value={bookingStatusFilter}
                  onChange={(e) => setBookingStatusFilter(e.target.value)}
                  className="ap-btn"
                  aria-label="Filter bookings by status"
                >
                  <option value="all">All Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Cancelled">Cancelled</option>
                  <option value="Refund Requested">Refund Pending</option>
                </select>
              </div>
              <span>{filteredBookings.length} bookings</span>
            </div>

            <div className="ap-table-wrap">
              <table className="ap-table">
                <thead>
                  <tr>
                    <th>Reference ID</th>
                    <th>Package</th>
                    <th>Guest</th>
                    <th>Travel Date</th>
                    <th>Travelers</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Payment</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.map((b) => (
                    <tr key={b._id}>
                      <td><strong>{b.bookingReference || String(b._id).slice(-8)}</strong></td>
                      <td>
                        <div>{b.package?.title || "-"}</div>
                        {b.cancellationReason && (
                          <small
                            style={{
                              display: "block",
                              color: "#b91c1c",
                              marginTop: 2,
                              maxWidth: 240,
                            }}
                          >
                            Reason: {b.cancellationReason}
                          </small>
                        )}
                      </td>
                      <td>
                        <div>
                          {b.user?.fullName ||
                            b.travelerDetails?.fullName ||
                            b.travelers?.[0]?.fullName ||
                            "-"}
                        </div>
                        <small style={{ color: "var(--ap-text-muted)" }}>
                          {b.user?.email ||
                            b.contactEmail ||
                            b.travelerDetails?.email ||
                            b.travelers?.[0]?.email ||
                            ""}
                        </small>
                      </td>
                      <td>{formatDate(b.travelDate)}</td>
                      <td>{b.numTravelers}</td>
                      <td><strong>{formatCurrency(b.totalAmount)}</strong></td>
                      <td>
                        <span className={`ap-badge ${statusBadgeClass(b.bookingStatus)}`}>
                          {b.bookingStatus}
                        </span>
                      </td>
                      <td>
                        <span className={`ap-badge ${statusBadgeClass(b.paymentStatus)}`}>
                          {b.paymentStatus === "Refund Requested"
                            ? "Refund Pending"
                            : b.paymentStatus}
                        </span>
                      </td>
                      <td>
                        <div className="ap-actions">
                          <button
                            type="button"
                            className="ap-btn sm"
                            onClick={() => openModal("travelers", "view", b)}
                            title="View Travelers"
                          >
                            <Eye size={13} />
                          </button>
                          {b.bookingStatus === "Pending" && (
                            <button
                              type="button"
                              className="ap-btn sm primary"
                              onClick={() => handleConfirmBooking(b)}
                            >
                              Approve
                            </button>
                          )}
                          {b.paymentStatus === "Refund Requested" && (
                            <button
                              type="button"
                              className="ap-btn sm primary"
                              onClick={() => setConfirmAction({ kind: "refund", booking: b })}
                              title="Confirm & Approve 99% Refund"
                            >
                              Approve Refund
                            </button>
                          )}
                          <button
                            type="button"
                            className="ap-btn sm"
                            onClick={() => openModal("booking", "edit", b)}
                            title="Edit Booking"
                          >
                            <Pencil size={13} /> Edit
                          </button>
                          {b.bookingStatus !== "Cancelled" && (
                            <button
                              type="button"
                              className="ap-btn sm danger"
                              onClick={() => setConfirmAction({ kind: "cancel", booking: b })}
                              title="Cancel Booking"
                            >
                              Cancel
                            </button>
                          )}
                          <button
                            type="button"
                            className="ap-btn sm danger"
                            onClick={() =>
                              handleDelete(
                                "booking",
                                b._id,
                                b.bookingReference || "Booking"
                              )
                            }
                            title="Delete Booking"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* USERS & ADMINS TAB */}
        {activeTab === "users" && (
          <div className="ap-card">
            <div className="ap-toolbar">
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", flex: 1 }}>
                <div className="ap-search">
                  <Search size={16} />
                  <input
                    placeholder="Search name, email, role..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="ap-btn"
                >
                  <option value="all">All Collections</option>
                  <option value="customer">Users (users)</option>
                  <option value="admin">Admins (admins)</option>
                </select>
              </div>
              <button
                type="button"
                className="ap-btn primary"
                onClick={() => openModal("account", "create")}
              >
                <Plus size={15} /> Add User / Admin
              </button>
            </div>

            <div className="ap-table-wrap">
              <table className="ap-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Role</th>
                    <th>DB Collection</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAccounts.map((acc) => (
                    <tr key={acc._id}>
                      <td><strong>{acc.fullName}</strong></td>
                      <td>{acc.email}</td>
                      <td>{acc.phone || "-"}</td>
                      <td>
                        <span className={`ap-badge ${acc.role === "admin" ? "purple" : "blue"}`}>
                          {acc.role}
                        </span>
                      </td>
                      <td><code>{acc.collection}</code></td>
                      <td>{formatDate(acc.createdAt)}</td>
                      <td>
                        <div className="ap-actions">
                          <button
                            type="button"
                            className="ap-btn sm"
                            onClick={() => openModal("account", "edit", acc)}
                          >
                            <Pencil size={13} /> Edit
                          </button>
                          <button
                            type="button"
                            className="ap-btn sm danger"
                            onClick={() => handleDelete("account", acc._id, acc.email)}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* DESTINATIONS TAB */}
        {activeTab === "destinations" && (
          <div className="ap-card">
            <div className="ap-toolbar">
              <h3>All Destinations ({destinations.length})</h3>
              <button
                type="button"
                className="ap-btn primary"
                onClick={() => openModal("destination", "create")}
              >
                <Plus size={15} /> Add Destination
              </button>
            </div>
            <div className="ap-table-wrap">
              <table className="ap-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>City / Country</th>
                    <th>Category</th>
                    <th>Best Time</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {destinations.map((d) => (
                    <tr key={d._id}>
                      <td><strong>{d.name}</strong></td>
                      <td>{d.city}, {d.country}</td>
                      <td><span className="ap-badge blue">{d.category}</span></td>
                      <td>{d.bestTimeToVisit || "-"}</td>
                      <td>
                        <div className="ap-actions">
                          <button
                            type="button"
                            className="ap-btn sm"
                            onClick={() => openModal("destination", "edit", d)}
                          >
                            <Pencil size={13} /> Edit
                          </button>
                          <button
                            type="button"
                            className="ap-btn sm danger"
                            onClick={() => handleDelete("destination", d._id, d.name)}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* PACKAGES TAB */}
        {activeTab === "packages" && (
          <div className="ap-card">
            <div className="ap-toolbar">
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", flex: 1 }}>
                <div className="ap-search">
                  <Search size={16} />
                  <input
                    placeholder="Search package title or destination..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <span style={{ alignSelf: "center" }}>
                  {filteredPackages.length} packages
                </span>
              </div>
              <button
                type="button"
                className="ap-btn primary"
                onClick={() => openModal("package", "create")}
              >
                <Plus size={15} /> Add Package
              </button>
            </div>
            <div className="ap-table-wrap">
              <table className="ap-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Destination</th>
                    <th>Duration</th>
                    <th>Price / Person</th>
                    <th>Max Group</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPackages.map((p) => (
                    <tr key={p._id}>
                      <td><strong>{p.title}</strong></td>
                      <td>{p.destination?.name || "-"}</td>
                      <td>{p.durationDays} Days</td>
                      <td><strong>{formatCurrency(p.pricePerPerson)}</strong></td>
                      <td>{p.maxGroupSize}</td>
                      <td>
                        <span className={`ap-badge ${p.isAvailable ? "green" : "red"}`}>
                          {p.isAvailable ? "Available" : "Disabled"}
                        </span>
                      </td>
                      <td>
                        <div className="ap-actions">
                          <button
                            type="button"
                            className="ap-btn sm"
                            onClick={() => openModal("package", "edit", p)}
                          >
                            <Pencil size={13} /> Edit
                          </button>
                          <button
                            type="button"
                            className="ap-btn sm danger"
                            onClick={() => handleDelete("package", p._id, p.title)}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ITINERARIES TAB */}
        {activeTab === "itineraries" && (
          <div className="ap-card">
            <div className="ap-toolbar">
              <h3>Package Itineraries ({itineraries.length})</h3>
            </div>
            <div className="ap-table-wrap">
              <table className="ap-table">
                <thead>
                  <tr>
                    <th>Package</th>
                    <th>Day</th>
                    <th>Activity Title</th>
                    <th>Meals</th>
                    <th>Stay Location</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {itineraries.map((it) => (
                    <tr key={it._id}>
                      <td><strong>{it.package?.title || "-"}</strong></td>
                      <td>Day {it.dayNumber}</td>
                      <td>{it.activityTitle}</td>
                      <td><span className="ap-badge blue">{it.mealIncluded}</span></td>
                      <td>{it.stayLocation || "-"}</td>
                      <td>
                        <div className="ap-actions">
                          <button
                            type="button"
                            className="ap-btn sm"
                            onClick={() => openModal("itinerary", "edit", it)}
                          >
                            <Pencil size={13} /> Edit
                          </button>
                          <button
                            type="button"
                            className="ap-btn sm danger"
                            onClick={() => handleDelete("itinerary", it._id, it.activityTitle)}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SESSIONS TAB */}
        {activeTab === "sessions" && (
          <div className="ap-card">
            <div className="ap-toolbar">
              <h3>Login Sessions ({sessions.length})</h3>
            </div>
            <div className="ap-table-wrap">
              <table className="ap-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>IP Address</th>
                    <th>Device / Browser</th>
                    <th>Login Time</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sessions.map((s) => (
                    <tr key={s._id}>
                      <td>
                        <strong>{s.fullName || "Unknown"}</strong>
                        <div style={{ fontSize: "0.78rem", color: "var(--ap-text-muted)" }}>
                          {s.email || String(s.userId)}
                        </div>
                      </td>
                      <td>
                        <span className={`ap-badge ${s.role === "admin" ? "purple" : "blue"}`}>
                          {s.role || "customer"}
                        </span>
                      </td>
                      <td><code>{s.ipAddress}</code></td>
                      <td style={{ maxWidth: 240, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {s.userAgent || "-"}
                      </td>
                      <td>{s.loginAt ? new Date(s.loginAt).toLocaleString("en-IN") : "-"}</td>
                      <td>
                        <span className={`ap-badge ${s.isActive ? "green" : "red"}`}>
                          {s.isActive ? "Active" : "Ended"}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="ap-btn sm danger"
                          onClick={() => handleDelete("session", s._id, "Session")}
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* MODALS */}
      {modal && (
        <div className="ap-modal-backdrop" onClick={() => setModal(null)}>
          <div
            className={`ap-modal${modal.type === "travelers" ? " ap-modal-wide" : ""}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ap-modal-head">
              <div>
                <h3>
                  {modal.type === "travelers"
                    ? `Booking Details — ${modal.data.bookingReference || ""}`
                    : `${modal.mode === "create" ? "Add" : "Edit"} ${modal.type}`}
                </h3>
                {modal.type === "travelers" && (
                  <p className="ap-modal-sub">
                    {modal.data.package?.title || "Tour Package"} ·{" "}
                    {formatDate(modal.data.travelDate)}
                  </p>
                )}
              </div>
              <button type="button" className="ap-btn sm" onClick={() => setModal(null)}>
                <X size={15} />
              </button>
            </div>

            {modal.type === "travelers" ? (
              <div className="ap-booking-detail">
                {/* Summary Chips */}
                <div className="ap-detail-grid">
                  <div className="ap-detail-box">
                    <span>Booking Status</span>
                    <span className={`ap-badge ${statusBadgeClass(modal.data.bookingStatus)}`}>
                      {modal.data.bookingStatus}
                    </span>
                  </div>
                  <div className="ap-detail-box">
                    <span>Payment Status</span>
                    <span className={`ap-badge ${statusBadgeClass(modal.data.paymentStatus)}`}>
                      {modal.data.paymentStatus}
                    </span>
                  </div>
                  <div className="ap-detail-box">
                    <span>Hotel Tier</span>
                    <strong>{modal.data.hotelTier || "Standard"}</strong>
                  </div>
                  <div className="ap-detail-box">
                    <span>Private Cab</span>
                    <strong>{modal.data.cabAddon ? "Included" : "Not Added"}</strong>
                  </div>
                  <div className="ap-detail-box">
                    <span>Contact Email</span>
                    <strong>
                      {modal.data.contactEmail || modal.data.user?.email || "-"}
                    </strong>
                  </div>
                  <div className="ap-detail-box">
                    <span>Contact Phone</span>
                    <strong>
                      {modal.data.contactPhone || modal.data.user?.phone || "-"}
                    </strong>
                  </div>
                </div>

                {modal.data.specialRequests && (
                  <div className="ap-detail-note">
                    <span>Special Requests:</span> {modal.data.specialRequests}
                  </div>
                )}

                {(modal.data.cancellationReason ||
                  modal.data.paymentStatus === "Refund Requested" ||
                  modal.data.paymentStatus === "Refunded") && (
                    <div className="ap-detail-note">
                      <div>
                        <span>Cancellation Reason:</span>{" "}
                        {modal.data.cancellationReason || "Not specified"}
                      </div>
                      <div style={{ marginTop: 4 }}>
                        <span>Cancellation Fee (1%):</span>{" "}
                        {formatCurrency(
                          modal.data.cancellationFee ??
                          Math.round(Number(modal.data.totalAmount || 0) * 0.01)
                        )}{" "}
                        · <span>Refund Amount (99%):</span>{" "}
                        <strong>
                          {formatCurrency(
                            modal.data.refundAmount ??
                            Math.max(
                              0,
                              Number(modal.data.totalAmount || 0) -
                              Math.round(Number(modal.data.totalAmount || 0) * 0.01)
                            )
                          )}
                        </strong>
                      </div>
                    </div>
                  )}

                {/* Travelers List */}
                <div className="ap-detail-section-title">
                  Travelers ({(modal.data.travelers || []).length})
                </div>

                {(modal.data.travelers || []).length === 0 ? (
                  <p className="ap-empty-text">
                    No individual traveler records attached to this booking.
                  </p>
                ) : (
                  <div className="ap-traveler-list">
                    {modal.data.travelers.map((t, idx) => {
                      const isLead = idx === 0;
                      const initial = (t.fullName || "T").trim().charAt(0).toUpperCase();
                      return (
                        <div className="ap-traveler-card" key={idx}>
                          <div className="ap-traveler-avatar">{initial}</div>
                          <div className="ap-traveler-info">
                            <div className="ap-traveler-name-row">
                              <strong>{t.fullName || `Guest ${idx + 1}`}</strong>
                              <span className={`ap-badge ${isLead ? "purple" : "blue"}`}>
                                {isLead ? "Lead Traveler" : `Guest ${idx + 1}`}
                              </span>
                            </div>
                            <div className="ap-traveler-meta">
                              <span>Age: <strong>{t.age ?? "-"}</strong></span>
                              <span>Gender: <strong>{t.gender || "Not specified"}</strong></span>
                              {t.email && <span>Email: <strong>{t.email}</strong></span>}
                              {t.phone && <span>Phone: <strong>{t.phone}</strong></span>}
                              {t.idType && (
                                <span>
                                  ID: <strong>{t.idType}{t.idNumber ? ` (${t.idNumber})` : ""}</strong>
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Pricing Breakdown */}
                <div className="ap-detail-pricing">
                  <div className="ap-detail-section-title" style={{ marginTop: 0 }}>
                    Pricing Breakdown
                  </div>
                  {modal.data.pricingBreakdown ? (
                    <div className="ap-pricing-rows">
                      <div>
                        <span>Base Package ({modal.data.numTravelers} travelers)</span>
                        <strong>{formatCurrency(modal.data.pricingBreakdown.basePackageTotal)}</strong>
                      </div>
                      <div>
                        <span>Hotel Upgrade ({modal.data.hotelTier || "Standard"})</span>
                        <strong>{formatCurrency(modal.data.pricingBreakdown.hotelUpgradeCost)}</strong>
                      </div>
                      <div>
                        <span>Private Cab Add-On</span>
                        <strong>{formatCurrency(modal.data.pricingBreakdown.cabAddonCost)}</strong>
                      </div>
                      {Number(modal.data.pricingBreakdown.groupDiscountAmount) > 0 && (
                        <div className="discount">
                          <span>
                            Group Discount ({modal.data.pricingBreakdown.groupDiscountPercent || 0}%)
                          </span>
                          <strong>
                            -{formatCurrency(modal.data.pricingBreakdown.groupDiscountAmount)}
                          </strong>
                        </div>
                      )}
                      <div>
                        <span>GST (5%)</span>
                        <strong>{formatCurrency(modal.data.pricingBreakdown.gstAmount)}</strong>
                      </div>
                      <div className="total">
                        <span>Total Amount</span>
                        <strong>{formatCurrency(modal.data.totalAmount)}</strong>
                      </div>
                    </div>
                  ) : (
                    <div className="ap-pricing-rows">
                      <div className="total">
                        <span>Total Amount</span>
                        <strong>{formatCurrency(modal.data.totalAmount)}</strong>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <form className="ap-form-grid" onSubmit={handleModalSubmit}>
                {modal.type === "account" && (
                  <>
                    <div className="ap-field">
                      <label>Full Name</label>
                      <input
                        required
                        value={formState.fullName}
                        onChange={(e) => setFormState({ ...formState, fullName: e.target.value })}
                      />
                    </div>
                    <div className="ap-field">
                      <label>Email</label>
                      <input
                        type="email"
                        required
                        value={formState.email}
                        onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                      />
                    </div>
                    <div className="ap-field">
                      <label>Phone</label>
                      <input
                        value={formState.phone}
                        onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                      />
                    </div>
                    <div className="ap-field">
                      <label>Role (Collection)</label>
                      <select
                        value={formState.role}
                        onChange={(e) => setFormState({ ...formState, role: e.target.value })}
                      >
                        <option value="customer">customer (users collection)</option>
                        <option value="admin">admin (admins collection)</option>
                      </select>
                    </div>
                    <div className="ap-field">
                      <label>
                        {modal.mode === "create" ? "Password" : "New Password (leave blank to keep)"}
                      </label>
                      <input
                        type="password"
                        required={modal.mode === "create"}
                        value={formState.password}
                        onChange={(e) => setFormState({ ...formState, password: e.target.value })}
                      />
                    </div>
                  </>
                )}

                {modal.type === "booking" && (
                  <>
                    <div className="ap-field">
                      <label>Booking Status</label>
                      <select
                        value={formState.bookingStatus}
                        onChange={(e) => setFormState({ ...formState, bookingStatus: e.target.value })}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                    <div className="ap-field">
                      <label>Payment Status</label>
                      <select
                        value={formState.paymentStatus}
                        onChange={(e) => setFormState({ ...formState, paymentStatus: e.target.value })}
                      >
                        <option value="Unpaid">Unpaid</option>
                        <option value="Paid">Paid</option>
                        <option value="Refund Requested">Refund Requested</option>
                        <option value="Refunded">Refunded</option>
                      </select>
                    </div>
                    <div className="ap-field">
                      <label>Hotel Tier</label>
                      <select
                        value={formState.hotelTier}
                        onChange={(e) => setFormState({ ...formState, hotelTier: e.target.value })}
                      >
                        <option value="Standard">Standard</option>
                        <option value="Deluxe">Deluxe</option>
                        <option value="Luxury">Luxury</option>
                      </select>
                    </div>
                    <div className="ap-field">
                      <label>Travel Date</label>
                      <input
                        type="date"
                        value={formState.travelDate}
                        onChange={(e) => setFormState({ ...formState, travelDate: e.target.value })}
                      />
                    </div>
                    <div className="ap-field">
                      <label>Total Amount (INR)</label>
                      <input
                        type="number"
                        min="0"
                        value={formState.totalAmount}
                        onChange={(e) => setFormState({ ...formState, totalAmount: Number(e.target.value) })}
                      />
                    </div>
                  </>
                )}

                {modal.type === "destination" && (
                  <>
                    <div className="ap-field">
                      <label>Destination Name</label>
                      <input
                        required
                        value={formState.name}
                        onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                      />
                    </div>
                    <div className="ap-field">
                      <label>City</label>
                      <input
                        required
                        value={formState.city}
                        onChange={(e) => setFormState({ ...formState, city: e.target.value })}
                      />
                    </div>
                    <div className="ap-field">
                      <label>Country</label>
                      <input
                        required
                        value={formState.country}
                        onChange={(e) => setFormState({ ...formState, country: e.target.value })}
                      />
                    </div>
                    <div className="ap-field">
                      <label>Category</label>
                      <select
                        value={formState.category}
                        onChange={(e) => setFormState({ ...formState, category: e.target.value })}
                      >
                        <option value="Beach">Beach</option>
                        <option value="Mountain">Mountain</option>
                        <option value="Heritage">Heritage</option>
                        <option value="Adventure">Adventure</option>
                        <option value="City">City</option>
                      </select>
                    </div>
                    <div className="ap-field">
                      <label>Best Time to Visit</label>
                      <input
                        value={formState.bestTimeToVisit}
                        onChange={(e) => setFormState({ ...formState, bestTimeToVisit: e.target.value })}
                      />
                    </div>
                    <div className="ap-field">
                      <label>Description</label>
                      <textarea
                        rows="3"
                        value={formState.description}
                        onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                      />
                    </div>
                  </>
                )}

                {modal.type === "package" && (
                  <>
                    <div className="ap-field">
                      <label>Destination</label>
                      <select
                        required
                        value={formState.destination}
                        onChange={(e) => setFormState({ ...formState, destination: e.target.value })}
                      >
                        {destinations.map((d) => (
                          <option key={d._id} value={d._id}>
                            {d.name} ({d.country})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="ap-field">
                      <label>Package Title</label>
                      <input
                        required
                        value={formState.title}
                        onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                      />
                    </div>
                    <div className="ap-field">
                      <label>Duration (Days)</label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={formState.durationDays}
                        onChange={(e) => setFormState({ ...formState, durationDays: Number(e.target.value) })}
                      />
                    </div>
                    <div className="ap-field">
                      <label>Price Per Person (INR)</label>
                      <input
                        type="number"
                        min="0"
                        required
                        value={formState.pricePerPerson}
                        onChange={(e) => setFormState({ ...formState, pricePerPerson: Number(e.target.value) })}
                      />
                    </div>
                    <div className="ap-field">
                      <label>Max Group Size</label>
                      <input
                        type="number"
                        min="1"
                        value={formState.maxGroupSize}
                        onChange={(e) => setFormState({ ...formState, maxGroupSize: Number(e.target.value) })}
                      />
                    </div>
                    <div className="ap-field">
                      <label>Available</label>
                      <select
                        value={formState.isAvailable ? "true" : "false"}
                        onChange={(e) => setFormState({ ...formState, isAvailable: e.target.value === "true" })}
                      >
                        <option value="true">Available</option>
                        <option value="false">Disabled</option>
                      </select>
                    </div>
                  </>
                )}

                {modal.type === "itinerary" && (
                  <>
                    <div className="ap-field">
                      <label>Activity Title</label>
                      <input
                        required
                        value={formState.activityTitle}
                        onChange={(e) => setFormState({ ...formState, activityTitle: e.target.value })}
                      />
                    </div>
                    <div className="ap-field">
                      <label>Meal Included</label>
                      <select
                        value={formState.mealIncluded}
                        onChange={(e) => setFormState({ ...formState, mealIncluded: e.target.value })}
                      >
                        <option value="None">None</option>
                        <option value="Breakfast">Breakfast</option>
                        <option value="Lunch">Lunch</option>
                        <option value="Dinner">Dinner</option>
                        <option value="All Meals">All Meals</option>
                      </select>
                    </div>
                    <div className="ap-field">
                      <label>Stay Location</label>
                      <input
                        value={formState.stayLocation}
                        onChange={(e) => setFormState({ ...formState, stayLocation: e.target.value })}
                      />
                    </div>
                  </>
                )}

                <div className="ap-modal-foot">
                  <button type="button" className="ap-btn" onClick={() => setModal(null)}>
                    Cancel
                  </button>
                  <button type="submit" className="ap-btn primary" disabled={saving}>
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {confirmAction && (() => {
        const b = confirmAction.booking;
        const isRefund = confirmAction.kind === "refund";
        const total = Number(b.totalAmount || 0);
        const fee = b.cancellationFee ?? Math.round(total * 0.01);
        const refundAmt = b.refundAmount ?? Math.max(0, total - fee);

        return (
          <div
            className="ap-modal-backdrop"
            onClick={() => !saving && setConfirmAction(null)}
          >
            <div className="ap-modal" onClick={(e) => e.stopPropagation()}>
              <div className="ap-modal-head">
                <h3>
                  {isRefund
                    ? `Confirm Refund (${b.bookingReference || "Booking"})`
                    : `Confirm Cancellation (${b.bookingReference || "Booking"})`}
                </h3>
                <button
                  type="button"
                  className="ap-btn sm"
                  onClick={() => !saving && setConfirmAction(null)}
                >
                  <X size={16} />
                </button>
              </div>

              <div className="ap-modal-body">
                <p style={{ margin: "0 0 12px", fontSize: 14 }}>
                  {isRefund
                    ? "Are you sure you want to approve and mark this refund as Paid/Refunded?"
                    : "Are you sure you want to cancel this booking?"}
                </p>

                <div className="ap-detail-note" style={{ marginBottom: 12 }}>
                  <div>
                    <span>Package:</span> {b.package?.title || "-"}
                  </div>
                  <div>
                    <span>Total Amount:</span> {formatCurrency(total)}
                  </div>
                  {isRefund && (
                    <>
                      <div>
                        <span>Cancellation Fee (1%):</span> - {formatCurrency(fee)}
                      </div>
                      <div>
                        <span>Refund Amount (99%):</span>{" "}
                        <strong>{formatCurrency(refundAmt)}</strong>
                      </div>
                    </>
                  )}
                  {b.cancellationReason && (
                    <div>
                      <span>User Reason:</span> {b.cancellationReason}
                    </div>
                  )}
                </div>

                <div className="ap-modal-foot">
                  <button
                    type="button"
                    className="ap-btn"
                    disabled={saving}
                    onClick={() => setConfirmAction(null)}
                  >
                    {isRefund ? "Cancel" : "Keep Booking"}
                  </button>
                  <button
                    type="button"
                    className={`ap-btn ${isRefund ? "primary" : "danger"}`}
                    disabled={saving}
                    onClick={() =>
                      isRefund ? handleApproveRefund(b) : handleCancelBooking(b)
                    }
                  >
                    {saving
                      ? "Processing..."
                      : isRefund
                      ? "Confirm Refund"
                      : "Confirm Cancel"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

export default AdminDashboard;

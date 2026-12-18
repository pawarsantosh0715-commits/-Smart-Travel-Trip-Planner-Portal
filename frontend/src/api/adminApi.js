const API_BASE_URL = (process.env.REACT_APP_API_URL || "").replace(/\/$/, "");

async function adminRequest(path, token, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }
  return data;
}

export const fetchAdminOverview = (token) =>
  adminRequest("/api/admin/overview", token);

// Users & Admins
export const fetchAdminAccounts = (token) =>
  adminRequest("/api/admin/users", token);
export const createAdminAccount = (token, payload) =>
  adminRequest("/api/admin/users", token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
export const updateAdminAccount = (token, id, payload) =>
  adminRequest(`/api/admin/users/${id}`, token, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
export const deleteAdminAccount = (token, id) =>
  adminRequest(`/api/admin/users/${id}`, token, { method: "DELETE" });

// Bookings
export const fetchAdminBookings = (token) =>
  adminRequest("/api/admin/bookings", token);
export const updateAdminBooking = (token, id, payload) =>
  adminRequest(`/api/admin/bookings/${id}`, token, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
export const deleteAdminBooking = (token, id) =>
  adminRequest(`/api/admin/bookings/${id}`, token, { method: "DELETE" });

// Destinations
export const fetchAdminDestinations = (token) =>
  adminRequest("/api/admin/destinations", token);
export const createAdminDestination = (token, payload) =>
  adminRequest("/api/admin/destinations", token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
export const updateAdminDestination = (token, id, payload) =>
  adminRequest(`/api/admin/destinations/${id}`, token, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
export const deleteAdminDestination = (token, id) =>
  adminRequest(`/api/admin/destinations/${id}`, token, { method: "DELETE" });

// Packages
export const fetchAdminPackages = (token) =>
  adminRequest("/api/admin/packages", token);
export const createAdminPackage = (token, payload) =>
  adminRequest("/api/admin/packages", token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
export const updateAdminPackage = (token, id, payload) =>
  adminRequest(`/api/admin/packages/${id}`, token, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
export const deleteAdminPackage = (token, id) =>
  adminRequest(`/api/admin/packages/${id}`, token, { method: "DELETE" });

// Itineraries & Sessions
export const fetchAdminItineraries = (token) =>
  adminRequest("/api/admin/itineraries", token);
export const updateAdminItinerary = (token, id, payload) =>
  adminRequest(`/api/admin/itineraries/${id}`, token, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
export const deleteAdminItinerary = (token, id) =>
  adminRequest(`/api/admin/itineraries/${id}`, token, { method: "DELETE" });

export const fetchAdminSessions = (token) =>
  adminRequest("/api/admin/sessions", token);
export const deleteAdminSession = (token, id) =>
  adminRequest(`/api/admin/sessions/${id}`, token, { method: "DELETE" });

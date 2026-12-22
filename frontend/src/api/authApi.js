const API_BASE_URL = (process.env.REACT_APP_API_URL || "").replace(/\/$/, "");
const AUTH_TIMEOUT_MS = 12000;

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), AUTH_TIMEOUT_MS);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (err) {
    if (err.name === "AbortError") {
      throw new Error("Server response timed out. Please check that the backend is running.");
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export async function loginRequest({ email, password, role }) {
  const response = await fetchWithTimeout(`${API_BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email,
      password,
      ...(role ? { role } : {}),
    }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Login failed (${response.status})`);
  }
  return data;
}

export async function registerRequest({ fullName, email, password, phone, role }) {
  const response = await fetchWithTimeout(`${API_BASE_URL}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName,
      email,
      password,
      ...(phone ? { phone } : {}),
      role,
    }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Registration failed (${response.status})`);
  }
  return data;
}

export async function fetchCurrentUser(token) {
  const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || `Session invalid (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return data;
}

export async function updateProfileRequest(token, payload) {
  const response = await fetchWithTimeout(`${API_BASE_URL}/api/auth/me`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Failed to update profile (${response.status})`);
  }
  return data;
}

export async function fetchSessions(token) {
  const response = await fetch(`${API_BASE_URL}/api/auth/sessions`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || `Failed to load sessions (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return data;
}

export async function revokeSessionRequest(token, sessionId) {
  const response = await fetch(`${API_BASE_URL}/api/auth/sessions/${encodeURIComponent(sessionId)}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || `Failed to end session (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return data;
}

export async function logoutRequest(token) {
  if (!token) return;
  await fetch(`${API_BASE_URL}/api/auth/logout`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }).catch(() => {});
}

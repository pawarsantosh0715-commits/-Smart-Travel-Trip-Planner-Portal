const API_BASE_URL = (process.env.REACT_APP_API_URL || "").replace(/\/$/, "");

export function buildDestinationsQuery(filters = {}) {
  const params = new URLSearchParams();

  if (filters.q && filters.q.trim()) {
    params.set("q", filters.q.trim());
  }
  if (filters.budget && filters.budget !== "all") {
    params.set("budget", filters.budget);
  }
  if (filters.duration && filters.duration !== "all") {
    params.set("duration", filters.duration);
  }
  if (filters.season && filters.season !== "all") {
    params.set("season", filters.season);
  }
  if (filters.category && filters.category !== "all") {
    params.set("category", filters.category);
  }
  if (filters.sort && filters.sort !== "recommended") {
    params.set("sort", filters.sort);
  }

  return params.toString();
}

export async function fetchDestinations(filters = {}, { signal } = {}) {
  const query = buildDestinationsQuery(filters);
  const url = `${API_BASE_URL}/api/destinations${query ? `?${query}` : ""}`;

  const response = await fetch(url, { signal });
  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.message || `Failed to load destinations (${response.status})`);
  }

  return response.json();
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

/**
 * Fetch destinations from the backend REST API using search & catalog filter params.
 * Uses relative `/api` in Vite dev mode (proxied to port 5000) or `VITE_API_BASE_URL` when set.
 */
export async function searchDestinations(filters = {}, { signal } = {}) {
  const params = new URLSearchParams();

  if (filters.q?.trim()) params.set('q', filters.q.trim());
  if (filters.budget && filters.budget !== 'all') params.set('budget', filters.budget);
  if (filters.duration && filters.duration !== 'all') params.set('duration', filters.duration);
  if (filters.season && filters.season !== 'all') params.set('season', filters.season);
  if (filters.category && filters.category !== 'all') params.set('category', filters.category);
  if (filters.sort && filters.sort !== 'recommended') params.set('sort', filters.sort);

  const queryString = params.toString();
  const base = import.meta.env.DEV ? '/api' : API_BASE;
  const url = `${base}/destinations${queryString ? `?${queryString}` : ''}`;

  const response = await fetch(url, { signal });
  if (!response.ok) {
    let message = `Failed to load destinations (${response.status})`;
    try {
      const errorBody = await response.json();
      if (errorBody?.message) message = errorBody.message;
    } catch {
      // Ignore non-JSON error responses
    }
    throw new Error(message);
  }

  return response.json();
}

/**
 * Check backend API health status (`/api/health`).
 */
export async function checkApiHealth({ signal } = {}) {
  const base = import.meta.env.DEV ? '/api' : API_BASE;
  const response = await fetch(`${base}/health`, { signal });
  if (!response.ok) {
    throw new Error('API unreachable');
  }
  return response.json();
}

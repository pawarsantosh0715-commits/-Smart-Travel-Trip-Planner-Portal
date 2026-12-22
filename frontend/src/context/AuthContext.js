import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  fetchCurrentUser,
  loginRequest,
  logoutRequest,
  registerRequest,
  updateProfileRequest,
} from "../api/authApi";

const TOKEN_KEY = "smart_travel_auth_token";
const USER_KEY = "smart_travel_auth_user";

const AuthContext = createContext(null);

function readStoredSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);

  const sessionToken = sessionStorage.getItem(TOKEN_KEY);
  const sessionUser = sessionStorage.getItem(USER_KEY);
  if (sessionToken && sessionUser) {
    try {
      return { token: sessionToken, user: JSON.parse(sessionUser), storage: sessionStorage };
    } catch {
      sessionStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(USER_KEY);
    }
  }

  return { token: null, user: null, storage: sessionStorage };
}

function clearStoredSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
}

function persistSession(token, user) {
  clearStoredSession();
  sessionStorage.setItem(TOKEN_KEY, token);
  sessionStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => readStoredSession().token);
  const [user, setUser] = useState(() => readStoredSession().user);
  const [loading, setLoading] = useState(() => Boolean(readStoredSession().token));

  useEffect(() => {
    const stored = readStoredSession();
    if (!stored.token) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    fetchCurrentUser(stored.token)
      .then((data) => {
        if (cancelled) return;
        if (data?.user) {
          setUser(data.user);
          stored.storage.setItem(USER_KEY, JSON.stringify(data.user));
        }
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.status === 401 || err.status === 403) {
          clearStoredSession();
          setToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!token) return undefined;

    const verifyActiveSession = () => {
      if (document.visibilityState && document.visibilityState !== "visible") {
        return;
      }
      fetchCurrentUser(token).catch((err) => {
        if (err.status === 401 || err.status === 403) {
          clearStoredSession();
          setToken(null);
          setUser(null);
        }
      });
    };

    window.addEventListener("focus", verifyActiveSession);
    document.addEventListener("visibilitychange", verifyActiveSession);
    return () => {
      window.removeEventListener("focus", verifyActiveSession);
      document.removeEventListener("visibilitychange", verifyActiveSession);
    };
  }, [token]);

  const login = useCallback(async ({ email, password, role }) => {
    const data = await loginRequest({ email, password, role });
    persistSession(data.token, data.user);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async ({ fullName, email, password, phone, role }) => {
    const data = await registerRequest({ fullName, email, password, phone, role });
    persistSession(data.token, data.user);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const updateProfile = useCallback(
    async (payload) => {
      const activeToken = token || readStoredSession().token;
      const data = await updateProfileRequest(activeToken, payload);
      if (data?.user) {
        persistSession(activeToken, data.user);
        setUser(data.user);
      }
      return data?.user;
    },
    [token]
  );

  const logout = useCallback(() => {
    const activeToken = token || readStoredSession().token;
    logoutRequest(activeToken);
    clearStoredSession();
    setToken(null);
    setUser(null);
  }, [token]);

  const value = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(token && user),
    isAdmin: user?.role === "admin",
    login,
    register,
    updateProfile,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}

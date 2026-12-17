import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  fetchCurrentUser,
  loginRequest,
  registerRequest,
} from "../api/authApi";

const TOKEN_KEY = "smart_travel_auth_token";
const USER_KEY = "smart_travel_auth_user";

const AuthContext = createContext(null);

function readStoredSession() {
  const localToken = localStorage.getItem(TOKEN_KEY);
  const localUser = localStorage.getItem(USER_KEY);
  if (localToken && localUser) {
    try {
      return { token: localToken, user: JSON.parse(localUser), storage: localStorage };
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
  }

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

  return { token: null, user: null, storage: localStorage };
}

function clearStoredSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
}

function persistSession(token, user, rememberMe = true) {
  clearStoredSession();
  const targetStorage = rememberMe ? localStorage : sessionStorage;
  targetStorage.setItem(TOKEN_KEY, token);
  targetStorage.setItem(USER_KEY, JSON.stringify(user));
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

  const login = useCallback(async ({ email, password, role, rememberMe = true }) => {
    const data = await loginRequest({ email, password, role });
    persistSession(data.token, data.user, rememberMe);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async ({ fullName, email, password, phone, role }) => {
    const data = await registerRequest({ fullName, email, password, phone, role });
    persistSession(data.token, data.user, true);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    clearStoredSession();
    setToken(null);
    setUser(null);
  }, []);

  const value = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(token && user),
    isAdmin: user?.role === "admin",
    login,
    register,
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

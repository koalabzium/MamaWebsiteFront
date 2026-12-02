import { useState, useCallback, useEffect } from "react";
import { SESSION_EXPIRED_EVENT } from "../services/sessionExpiry";

const TOKEN_KEY = "token";

// Reads the JWT payload without verifying it. Only used for UI decisions
// (which screens to show); the API checks the real role on every request.
export const decodeTokenPayload = (token) => {
  try {
    const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(part));
  } catch {
    return null;
  }
};

const ADMIN_ROLES = ["admin", "superadmin"];

// Tokens from before user roles carry no `sub`; the API rejects them, so
// drop them here and show the login form instead.
const readStoredToken = () => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return null;
  const payload = decodeTokenPayload(token);
  if (!payload || !payload.sub) {
    localStorage.removeItem(TOKEN_KEY);
    return null;
  }
  return token;
};

// Single source of truth for "am I logged in", replacing the ad hoc
// localStorage.getItem("token") reads that used to be duplicated across
// adminPanel.jsx, books.jsx, bookDetails.jsx, BookBorrowings.jsx, etc.
// Deliberately a plain hook, not Context: nothing in this app needs a login
// on one screen to live-update a sibling screen without a remount, so a
// Context/Provider would be more machinery than the app needs.
//
// `role` comes from the token, so it's as of the last login: someone
// promoted or demoted sees the change after logging in again (the API
// enforces the new role straight away regardless).
const useAuth = () => {
  const [token, setToken] = useState(readStoredToken);

  const login = useCallback((newToken) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    setToken(newToken);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
  }, []);

  // The API rejected our token mid-session (see services/sessionExpiry.js).
  useEffect(() => {
    const onExpired = () => setToken(null);
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, []);

  const payload = token ? decodeTokenPayload(token) : null;
  const role = (payload && payload.role) || null;

  return {
    token,
    isLoggedIn: !!token,
    role,
    isAdmin: ADMIN_ROLES.includes(role),
    login,
    logout,
  };
};

export default useAuth;

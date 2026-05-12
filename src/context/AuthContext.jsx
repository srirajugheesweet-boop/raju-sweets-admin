import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const AuthContext = createContext(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [sessionToken, setSessionToken] = useState(() => localStorage.getItem('rgs_session'));
  const [refreshToken, setRefreshToken] = useState(() => localStorage.getItem('rgs_refresh'));
  const [loading, setLoading] = useState(true);

  // ── Validate stored session on mount ───────────────────────────────────
  useEffect(() => {
    const init = async () => {
      const stored = localStorage.getItem('rgs_session');
      if (!stored) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`${API_BASE}/users/me`, {
          headers: { Authorization: `Bearer ${stored}` },
        });
        if (res.ok) {
          const data = await res.json();
          setUser(data);
          setSessionToken(stored);
        } else {
          // Try refreshing
          await tryRefresh();
        }
      } catch {
        clearSession();
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const tryRefresh = async () => {
    const stored = localStorage.getItem('rgs_refresh');
    if (!stored) { clearSession(); return; }
    try {
      const res = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: stored }),
      });
      if (res.ok) {
        const data = await res.json();
        saveSession(data.sessionToken, data.refreshToken);
        // Re-fetch profile
        const profileRes = await fetch(`${API_BASE}/users/me`, {
          headers: { Authorization: `Bearer ${data.sessionToken}` },
        });
        if (profileRes.ok) {
          setUser(await profileRes.json());
        }
      } else {
        clearSession();
      }
    } catch {
      clearSession();
    }
  };

  const saveSession = (session, refresh) => {
    localStorage.setItem('rgs_session', session);
    localStorage.setItem('rgs_refresh', refresh);
    setSessionToken(session);
    setRefreshToken(refresh);
  };

  const clearSession = () => {
    localStorage.removeItem('rgs_session');
    localStorage.removeItem('rgs_refresh');
    setSessionToken(null);
    setRefreshToken(null);
    setUser(null);
  };

  // ── OTP Flow ────────────────────────────────────────────────────────────
  const sendOtp = async (mobile) => {
    const res = await fetch(`${API_BASE}/auth/send-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mobile }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to send OTP');
    return data;
  };

  const verifyOtp = async (mobile, otp) => {
    const res = await fetch(`${API_BASE}/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mobile, otp }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'OTP verification failed');

    saveSession(data.sessionToken, data.refreshToken);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      if (sessionToken) {
        await fetch(`${API_BASE}/auth/logout`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${sessionToken}` },
        });
      }
    } catch (e) {
      // ignore
    } finally {
      clearSession();
    }
  };

  // ── Authenticated fetch helper ──────────────────────────────────────────
  const authFetch = useCallback(async (url, options = {}) => {
    const token = localStorage.getItem('rgs_session');
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
    const res = await fetch(`${API_BASE}${url}`, { ...options, headers });

    if (res.status === 401) {
      // Token expired — try refresh
      await tryRefresh();
      const newToken = localStorage.getItem('rgs_session');
      if (newToken) {
        return fetch(`${API_BASE}${url}`, {
          ...options,
          headers: { ...headers, Authorization: `Bearer ${newToken}` },
        });
      }
    }
    return res;
  }, [sessionToken]);

  const isSuperAdmin = user?.role === 'super_admin';
  const isStoreAdmin = user?.role === 'store_admin';
  const isEmployee = user?.role === 'employee';
  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider value={{
      user,
      sessionToken,
      loading,
      isAuthenticated,
      isSuperAdmin,
      isStoreAdmin,
      isEmployee,
      sendOtp,
      verifyOtp,
      logout,
      authFetch,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

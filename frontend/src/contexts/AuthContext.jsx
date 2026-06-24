import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth precisa estar dentro de AuthProvider');
  return ctx;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  // Verifica sessão salva ao carregar a página
  useEffect(() => {
    const sessionId = localStorage.getItem('session_id');
    if (!sessionId) {
      setLoading(false);
      return;
    }
    api.get('/auth/me')
      .then(r => setUser(r.data))
      .catch(() => {
        localStorage.removeItem('session_id');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  // ── E-mail + senha ──────────────────────────────────────
  const login = useCallback(async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('session_id', res.data.session_id);
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const register = useCallback(async (name, email, password) => {
    const res = await api.post('/auth/register', { name, email, password });
    localStorage.setItem('session_id', res.data.session_id);
    setUser(res.data.user);
    return res.data.user;
  }, []);

  // ── Google OAuth ────────────────────────────────────────
  const loginWithGoogle = useCallback(() => {
    window.location.href = 'http://localhost:8001/api/auth/google/login';
  }, []);

  const processGoogleCallback = useCallback(async (sessionId, userData) => {
    localStorage.setItem('session_id', sessionId);
    if (userData?.email) {
      setUser(userData);
      return true;
    }
    try {
      const res = await api.get('/auth/me');
      setUser(res.data);
      return true;
    } catch {
      localStorage.removeItem('session_id');
      return false;
    }
  }, []);

  // ── Logout ──────────────────────────────────────────────
  const logout = useCallback(async () => {
    try { await api.post('/auth/logout'); } catch {}
    localStorage.removeItem('session_id');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{
      user, loading,
      login, register,
      loginWithGoogle, processGoogleCallback,
      logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

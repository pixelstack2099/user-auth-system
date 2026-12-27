import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  fetchCurrentUser,
  loginUser,
  registerUser,
  logoutUser,
} from '../services/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetchCurrentUser();
      setUser(res.user);
      setSession(res.session);
      return res;
    } catch {
      setUser(null);
      setSession(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const login = useCallback(
    async (credentials) => {
      const res = await loginUser(credentials);
      setUser(res.user);
      await refreshSession();
      return res;
    },
    [refreshSession]
  );

  const register = useCallback(
    async (details) => {
      const res = await registerUser(details);
      setUser(res.user);
      await refreshSession();
      return res;
    },
    [refreshSession]
  );

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
      setSession(null);
    }
  }, []);

  const value = {
    user,
    session,
    loading,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'admin',
    setUser,
    refreshSession,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
};

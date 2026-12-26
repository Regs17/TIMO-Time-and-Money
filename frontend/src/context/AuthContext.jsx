import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  clearStoredSession,
  getStoredToken,
  getStoredUser,
  setStoredSession,
} from '../services/api';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser());
  const [token, setToken] = useState(() => getStoredToken());
  const [initializing, setInitializing] = useState(() => Boolean(getStoredToken()));

  const syncSession = useCallback((nextToken, nextUser) => {
    setToken(nextToken);
    setUser(nextUser);
    setStoredSession(nextToken, nextUser);
  }, []);

  const clearSession = useCallback(() => {
    clearStoredSession();
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession();
    };
    window.addEventListener('timo:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('timo:unauthorized', handleUnauthorized);
  }, [clearSession]);

  useEffect(() => {
    let active = true;

    async function verifyUser() {
      const existingToken = getStoredToken();
      if (!existingToken) {
        if (active) setInitializing(false);
        return;
      }

      try {
        const profile = await authService.getUser();
        if (active && profile) {
          syncSession(existingToken, profile);
        }
      } catch {
        if (active) {
          clearSession();
        }
      } finally {
        if (active) setInitializing(false);
      }
    }

    verifyUser();
    return () => {
      active = false;
    };
  }, [clearSession, syncSession]);

  const login = useCallback(
    async (credentials) => {
      const res = await authService.login(credentials);
      syncSession(res.token, res.user);
      return res;
    },
    [syncSession]
  );

  const register = useCallback(
    async (payload) => {
      const res = await authService.register(payload);
      syncSession(res.token, res.user);
      return res;
    },
    [syncSession]
  );

  const logout = useCallback(async () => {
    try {
      if (getStoredToken()) {
        await authService.logout();
      }
    } catch {
      // Tetap bersihkan sesi lokal walau token sudah kedaluwarsa di server.
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const value = {
    user,
    token,
    isAuthenticated: Boolean(token && user),
    initializing,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider.');
  }
  return ctx;
}

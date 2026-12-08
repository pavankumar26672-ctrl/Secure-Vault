import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  getCurrentUser,
  loginUser,
  loginMfaApi,
  logoutUser,
  setStoredToken,
  clearStoredToken,
  getStoredToken,
} from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedToken = getStoredToken();
    if (!storedToken) {
      setIsLoading(false);
      return;
    }
    setToken(storedToken);
    getCurrentUser()
      .then((userData) => {
        setUser(userData);
      })
      .catch(() => {
        clearStoredToken();
        setToken(null);
        setUser(null);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const login = useCallback(async (email, password) => {
    const result = await loginUser({ email, password });
    if (result.mfa_required) {
      return result; // Return mfa_required payload to trigger 2FA UI prompt
    }
    setStoredToken(result.access_token);
    setToken(result.access_token);
    setUser(result.user);
    return result;
  }, []);

  const completeMfaLogin = useCallback(async (mfaToken, code) => {
    const result = await loginMfaApi(mfaToken, code);
    setStoredToken(result.access_token);
    setToken(result.access_token);
    setUser(result.user);
    return result.user;
  }, []);

  const logout = useCallback(async () => {
    await logoutUser();
    setToken(null);
    setUser(null);
  }, []);

  const value = {
    user,
    token,
    isLoading,
    isAuthenticated: !!user,
    login,
    completeMfaLogin,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return ctx;
}

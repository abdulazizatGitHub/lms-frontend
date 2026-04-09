'use client';

import React, { createContext, useState, useEffect, useContext } from 'react';
import { verifyAuth, logoutUser } from './api';
import type { AuthUser, AuthContextValue } from '@/types/auth.types';

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * useAuth hook — access authenticated user and auth functions
 * @throws {Error} if used outside AuthProvider
 */
export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
};

interface Props {
  children: React.ReactNode;
}

/**
 * AuthProvider — wraps the app with authentication context
 * Automatically verifies user on mount via /auth/me endpoint
 *
 * Features:
 * - Auto-verify user on app load
 * - Handles token refresh via axios interceptor
 * - Provides user data and auth functions to all children
 */
export const AuthProvider = ({ children }: Props) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Verify user session on component mount
  useEffect(() => {
    checkContext();
  }, []);

  /**
   * Check if user is authenticated
   * Calls /auth/me to verify the session with the backend
   * If token is expired, axios interceptor handles silent refresh
   */
  const checkContext = async () => {
    try {
      const response = await verifyAuth();
      setUser(response.user);
    } catch {
      // Not authenticated or network error
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Update user state after successful login
   * @param userData - User object from login response
   */
  const loginContext = (userData: AuthUser) => {
    setUser(userData);
  };

  /**
   * Log out — clear user state and call logout endpoint
   */
  const logoutContext = async () => {
    try {
      await logoutUser();
    } catch {
      // Ignore logout errors — proceed to clear state
    }
    setUser(null);
  };

  const value: AuthContextValue = {
    user,
    loading,
    loginContext,
    logoutContext,
    checkContext,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

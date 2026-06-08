"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api, clearAuthSession, getAuthUser, getToken, setAuthSession } from "./api";

interface AuthContextValue {
  user: any | null;
  loading: boolean;
  isLoggedIn: boolean;
  loginWithGoogleToken: (idToken: string) => Promise<void>;
  loginWithFacebookToken: (accessToken: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setUser(getAuthUser());
    setLoading(false);
  }, []);

  const persistLogin = (payload: any) => {
    setAuthSession(payload);
    setUser(payload?.user || payload?.business || getAuthUser());
  };

  const value = useMemo<AuthContextValue>(() => ({
    user,
    loading,
    isLoggedIn: Boolean(getToken()),
    async loginWithGoogleToken(idToken: string) {
      const payload = await api("/base/auth/google", {
        method: "POST",
        body: { idToken },
        auth: false,
      });
      persistLogin(payload);
    },
    async loginWithFacebookToken(accessToken: string) {
      const payload = await api("/base/auth/facebook", {
        method: "POST",
        body: { accessToken },
        auth: false,
      });
      persistLogin(payload);
    },
    async logout() {
      try {
        await api("/base/auth/logout", { method: "POST" });
      } catch {
        // Logout must clear local state even if backend is unreachable.
      }
      clearAuthSession();
      setUser(null);
    },
    checkAuth() {
      return Boolean(getToken());
    },
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}

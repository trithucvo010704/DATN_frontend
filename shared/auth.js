import { STORAGE_KEYS, ROUTES } from "./config.js";

export function getToken() {
  return localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
}

export function getRefreshToken() {
  return localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
}

export function getAuthUser() {
  const raw = localStorage.getItem(STORAGE_KEYS.USER);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setAuthSession(payload = {}) {
  const { accessToken, refreshToken, user } = payload;
  if (accessToken) localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
  if (refreshToken) localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
  if (user) localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
}

export function clearAuthSession() {
  localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
  localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
  localStorage.removeItem(STORAGE_KEYS.USER);
}

export function isAuth() {
  return Boolean(getToken());
}

export function guardPage() {
  if (!isAuth()) {
    window.location.href = ROUTES.dashboardLogin;
    return false;
  }
  return true;
}

export async function logout(apiClient) {
  const token = getToken();
  try {
    if (token) {
      await apiClient("/base/auth/logout", { method: "POST" });
    }
  } catch {
    // Keep cleanup deterministic even if API fails.
  }
  clearAuthSession();
  window.location.href = ROUTES.dashboardLogin;
}

export async function refreshAccessToken(apiBase) {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  const res = await fetch(`${apiBase}/base/auth/refresh-token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken })
  });

  if (!res.ok) return null;
  const data = await res.json();
  if (!data || data.status !== 1 || !data.payload) return null;

  setAuthSession(data.payload);
  return data.payload.accessToken || null;
}


import { STORAGE_KEYS, ROUTES, API_BASE } from "../config";
import { UserDto } from "../dtos/user.dto";

export class AuthService {
  /**
   * @returns {string|null}
   */
  static getToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  }

  /**
   * @returns {string|null}
   */
  static getRefreshToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
  }

  /**
   * @returns {UserDto|null}
   */
  static getAuthUser(): UserDto | null {
    if (typeof window === "undefined") return null;
    const raw = localStorage.getItem(STORAGE_KEYS.USER);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      return new UserDto(parsed);
    } catch {
      return null;
    }
  }

  /**
   * Save session data to local storage
   */
  static setAuthSession(payload: { accessToken?: string; refreshToken?: string; user?: any } = {}) {
    if (typeof window === "undefined") return;
    const { accessToken, refreshToken, user } = payload;
    if (accessToken) localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
    if (refreshToken) localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
    if (user) localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    
    document.dispatchEvent(new CustomEvent("auth:status-change", { 
      detail: { isAuth: true, user: user ? new UserDto(user) : null } 
    }));
  }

  /**
   * Clear session data and local storage keys
   */
  static clearAuthSession() {
    if (typeof window === "undefined") return;
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
    
    document.dispatchEvent(new CustomEvent("auth:status-change", { 
      detail: { isAuth: false, user: null } 
    }));
  }

  /**
   * @returns {boolean}
   */
  static isAuth(): boolean {
    return Boolean(this.getToken());
  }

  /**
   * Protect dashboard pages from unauthorized access
   */
  static guardPage(): boolean {
    if (typeof window === "undefined") return false;
    if (!this.isAuth()) {
      window.location.href = ROUTES.dashboardLogin;
      return false;
    }
    return true;
  }

  /**
   * Log out the current user and redirect to login page
   */
  static async logout() {
    if (typeof window === "undefined") return;
    const token = this.getToken();
    try {
      if (token) {
        await fetch(`${API_BASE}/base/auth/logout`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          }
        });
      }
    } catch (err) {
      console.warn("Logout request failed:", err);
    }
    this.clearAuthSession();
    window.location.href = ROUTES.dashboardLogin;
  }

  /**
   * Call the refresh token endpoint using native fetch to avoid circular dependency
   * @returns {Promise<string|null>} New access token
   */
  static async refreshAccessToken(): Promise<string | null> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) return null;

    try {
      const res = await fetch(`${API_BASE}/base/auth/refresh-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken })
      });

      if (!res.ok) return null;
      const json = await res.json();
      if (!json || json.status !== 1 || !json.payload) return null;

      this.setAuthSession(json.payload);
      return json.payload.accessToken || null;
    } catch (err) {
      console.error("Token refresh failed:", err);
      return null;
    }
  }
}

import { API_BASE, STORAGE_KEYS } from "./config";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
}

export function setAuthSession(payload: { accessToken?: string; refreshToken?: string; user?: any } = {}) {
  if (typeof window === "undefined") return;
  if (payload.accessToken) localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, payload.accessToken);
  if (payload.refreshToken) localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, payload.refreshToken);
  if (payload.user) localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(payload.user));
}

export function clearAuthSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
  localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
  localStorage.removeItem(STORAGE_KEYS.USER);
}

export function getAuthUser(): any | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(STORAGE_KEYS.USER);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function refreshAccessToken(apiBase = API_BASE): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  try {
    const res = await fetch(`${apiBase}/base/auth/refresh-token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) return null;
    const json = await res.json();
    const payload = unwrapResponse(json);
    if (!payload?.accessToken) return null;
    setAuthSession(payload);
    return payload.accessToken;
  } catch {
    return null;
  }
}

function unwrapResponse(json: any) {
  if (!json || typeof json !== "object") return json;
  if (Object.prototype.hasOwnProperty.call(json, "payload")) return json.payload;
  if (Object.prototype.hasOwnProperty.call(json, "data")) return json.data;
  return json;
}

async function parseResponse(res: Response) {
  const contentType = res.headers.get("content-type") || "";
  const body = contentType.includes("application/json") ? await res.json() : await res.text();

  if (!res.ok) {
    const message = typeof body === "string" ? body : body?.message || "Yeu cau that bai";
    throw new Error(message);
  }

  if (body && typeof body === "object" && Object.prototype.hasOwnProperty.call(body, "agentName")) {
    if (body.success === false) throw new Error(body.message || "Agent request failed");
    return body.data;
  }

  if (body && typeof body === "object" && Object.prototype.hasOwnProperty.call(body, "status")) {
    if (body.status !== 1 && body.success === false) {
      throw new Error(body.message || "Yeu cau that bai");
    }
    return unwrapResponse(body);
  }

  return body;
}

type ApiOptions = Omit<RequestInit, "body"> & {
  auth?: boolean;
  retryOn401?: boolean;
  body?: any;
};

export async function api(endpoint: string, options: ApiOptions = {}) {
  const { auth = true, retryOn401 = true, headers, ...requestOptions } = options;
  const resolvedHeaders = new Headers(headers);
  const isFormData = requestOptions.body instanceof FormData;

  if (!isFormData && requestOptions.body && !resolvedHeaders.has("Content-Type")) {
    resolvedHeaders.set("Content-Type", "application/json");
  }

  const token = getToken();
  if (auth && token) {
    resolvedHeaders.set("Authorization", `Bearer ${token}`);
    if (endpoint.includes("/api/agent/") || endpoint.includes("/mcp/")) {
      resolvedHeaders.set("X-MCP-TOKEN", token);
    }
  }

  const body = !isFormData && requestOptions.body && typeof requestOptions.body !== "string"
    ? JSON.stringify(requestOptions.body)
    : requestOptions.body;

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...requestOptions,
    headers: resolvedHeaders,
    body,
  });

  if (response.status === 401 && auth && retryOn401) {
    const nextToken = await refreshAccessToken();
    if (nextToken) {
      resolvedHeaders.set("Authorization", `Bearer ${nextToken}`);
      if (endpoint.includes("/api/agent/") || endpoint.includes("/mcp/")) {
        resolvedHeaders.set("X-MCP-TOKEN", nextToken);
      }
      return parseResponse(await fetch(`${API_BASE}${endpoint}`, {
        ...requestOptions,
        headers: resolvedHeaders,
        body,
      }));
    }
    clearAuthSession();
    if (typeof window !== "undefined") window.location.href = "/dashboard/login";
  }

  return parseResponse(response);
}

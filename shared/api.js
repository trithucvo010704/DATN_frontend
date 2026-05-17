import { API_BASE } from "./config.js";
import { getToken, clearAuthSession, refreshAccessToken } from "./auth.js";

async function parseResponse(res) {
  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    const text = await res.text();
    throw new Error(text || "Phản hồi không hợp lệ");
  }

  const json = await res.json();
  // BaseResponse contract: {status, message, payload}
  if (Object.prototype.hasOwnProperty.call(json, "status")) {
    if (json.status === 0) {
      throw new Error(json.message || "Yêu cầu thất bại");
    }
    return json.payload;
  }

  // AgentResponse or custom JSON contracts: return raw body.
  return json;
}

export async function api(endpoint, options = {}) {
  const {
    auth = true,
    retryOn401 = true,
    headers = {},
    body,
    method = "GET"
  } = options;

  const resolvedHeaders = { ...headers };
  const isFormData = body instanceof FormData;

  if (!isFormData && body !== undefined && !resolvedHeaders["Content-Type"]) {
    resolvedHeaders["Content-Type"] = "application/json";
  }

  if (auth) {
    const token = getToken();
    if (token) {
      resolvedHeaders.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    method,
    headers: resolvedHeaders,
    body: isFormData || body === undefined ? body : JSON.stringify(body)
  });

  if (response.status === 401 && auth && retryOn401) {
    const refreshedToken = await refreshAccessToken(API_BASE);
    if (!refreshedToken) {
      clearAuthSession();
      window.location.href = "/dashboard/login.html";
      throw new Error("Phiên đăng nhập hết hạn");
    }

    const retryHeaders = { ...resolvedHeaders, Authorization: `Bearer ${refreshedToken}` };
    const retryResponse = await fetch(`${API_BASE}${endpoint}`, {
      method,
      headers: retryHeaders,
      body: isFormData || body === undefined ? body : JSON.stringify(body)
    });

    if (!retryResponse.ok) {
      const text = await retryResponse.text();
      throw new Error(text || "Yêu cầu thất bại");
    }

    return parseResponse(retryResponse);
  }

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || "Yeu cau that bai");
  }

  return parseResponse(response);
}


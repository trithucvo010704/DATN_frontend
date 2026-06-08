import { API_BASE } from "../config";
import { AuthService } from "./auth.service";
import { ApiResponseDto } from "../dtos/api-response.dto";

export class HttpError extends Error {
  status: number;
  errors: Record<string, string> | null;

  constructor(message: string, status: number, errors: Record<string, string> | null = null) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.errors = errors;
  }
}

export interface RequestOptions {
  auth?: boolean;
  retryOn401?: boolean;
  headers?: Record<string, string>;
  body?: any;
  method?: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
}

export class HttpService {
  /**
   * Core request client wrapping native Fetch API
   */
  static async request(endpoint: string, options: RequestOptions = {}): Promise<any> {
    const {
      auth = true,
      retryOn401 = true,
      headers = {},
      body,
      method = "GET"
    } = options;

    const url = `${API_BASE}${endpoint}`;

    // Intercept client-side mocks if defined
    const mockData = this.getMockResponse(endpoint);
    if (mockData !== null) {
      return mockData;
    }

    const resolvedHeaders = { ...headers };
    const isFormData = typeof window !== "undefined" && body instanceof FormData;

    if (!isFormData && body !== undefined && !resolvedHeaders["Content-Type"]) {
      resolvedHeaders["Content-Type"] = "application/json";
    }

    if (auth) {
      const token = AuthService.getToken();
      if (token) {
        resolvedHeaders.Authorization = `Bearer ${token}`;
        
        // Set X-MCP-TOKEN for AI/MCP endpoints as specified in mapping guide
        if (endpoint.includes("/mcp/") || endpoint.includes("/api/agent/")) {
          resolvedHeaders["X-MCP-TOKEN"] = token;
        }
      }
    }

    try {
      const response = await fetch(url, {
        method,
        headers: resolvedHeaders,
        body: isFormData || body === undefined ? body : JSON.stringify(body)
      });

      // Handle 401 Unauthorized
      if (response.status === 401 && auth && retryOn401) {
        const refreshedToken = await AuthService.refreshAccessToken();
        if (!refreshedToken) {
          AuthService.clearAuthSession();
          if (typeof window !== "undefined") {
            window.location.href = "/dashboard/login";
          }
          throw new HttpError("Phiên đăng nhập hết hạn", 401);
        }

        const retryHeaders = { ...resolvedHeaders };
        retryHeaders.Authorization = `Bearer ${refreshedToken}`;
        if (endpoint.includes("/mcp/") || endpoint.includes("/api/agent/")) {
          retryHeaders["X-MCP-TOKEN"] = refreshedToken;
        }

        const retryResponse = await fetch(url, {
          method,
          headers: retryHeaders,
          body: isFormData || body === undefined ? body : JSON.stringify(body)
        });

        return await this.parseResponse(retryResponse);
      }

      if (!response.ok) {
        let errJson: any;
        try {
          errJson = await response.json();
        } catch {
          const text = await response.text();
          throw new HttpError(text || "Yêu cầu thất bại", response.status);
        }
        
        throw new HttpError(
          errJson.message || "Yêu cầu thất bại", 
          response.status, 
          errJson.errors || null
        );
      }

      return await this.parseResponse(response);
    } catch (error: any) {
      if (error instanceof HttpError) {
        throw error;
      }
      console.error(`HttpService Error [${method} ${endpoint}]:`, error);
      throw new HttpError(error.message || "Lỗi kết nối server", 500);
    }
  }

  /**
   * Parse the fetch response according to the BaseResponse JSON contract
   */
  static async parseResponse(response: Response): Promise<any> {
    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      return await response.text();
    }

    const json = await response.json();

    // Support unpacking AgentResponse
    if (json && Object.prototype.hasOwnProperty.call(json, "agentName")) {
      if (json.success === false) {
        throw new HttpError(json.message || "Yêu cầu từ Agent thất bại", 400);
      }
      return json.data;
    }

    const apiRes = new ApiResponseDto(json);

    if (Object.prototype.hasOwnProperty.call(json, "status") && !apiRes.isSuccess) {
      throw new HttpError(apiRes.message || "Yêu cầu thất bại", 400, apiRes.errors);
    }

    if (Object.prototype.hasOwnProperty.call(json, "status")) {
      return apiRes.payload;
    }

    return json;
  }

  static get(endpoint: string, options: RequestOptions = {}): Promise<any> {
    return this.request(endpoint, { ...options, method: "GET" });
  }

  static post(endpoint: string, body?: any, options: RequestOptions = {}): Promise<any> {
    return this.request(endpoint, { ...options, method: "POST", body });
  }

  static put(endpoint: string, body?: any, options: RequestOptions = {}): Promise<any> {
    return this.request(endpoint, { ...options, method: "PUT", body });
  }

  static delete(endpoint: string, options: RequestOptions = {}): Promise<any> {
    return this.request(endpoint, { ...options, method: "DELETE" });
  }

  /**
   * Offline Client Mock datasets
   */
  static getMockResponse(_endpoint: string): any {
    return null;
  }
}

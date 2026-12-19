import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "");

// One shared Axios instance, with its base URL supplied by Vite's environment.
export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: { Accept: "application/json" },
});

// Shared key used by AuthContext in the next step.
export const TOKEN_KEY = "shopmini-token";
export const SESSION_EXPIRED_EVENT = "shopmini:session-expired";

export function readToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY) ?? localStorage.getItem(TOKEN_KEY);
  } catch { return null; }
}

export function saveToken(token: string, remember: boolean) {
  const target = remember ? localStorage : sessionStorage;
  const other = remember ? sessionStorage : localStorage;
  other.removeItem(TOKEN_KEY);
  target.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  if (sessionStorage.getItem(TOKEN_KEY) !== null) sessionStorage.removeItem(TOKEN_KEY);
  else localStorage.removeItem(TOKEN_KEY);
}

function isOurApi(baseURL?: string, url?: string): boolean {
  const path = url ?? "";
  return !!API_BASE_URL && baseURL === API_BASE_URL &&
    path.startsWith("/") && !path.startsWith("//") && !path.includes("\\");
}

function isPublicAuth(url?: string): boolean {
  const path = (url ?? "").split(/[?#]/, 1)[0].replace(/\/+$/, "");
  return path === "/auth/login" || path === "/auth/register";
}

// Attach the JWT only to requests addressed to our configured API.
api.interceptors.request.use((config) => {
  if (!isOurApi(config.baseURL, config.url) || isPublicAuth(config.url)) {
    return config;
  }
  let token: string | null = null;
  try { token = readToken(); } catch { /* Storage unavailable. */ }
  if (token) config.headers.set("Authorization", `Bearer ${token}`);
  return config;
});

// Only invalidate the session that actually sent the rejected token.
// A 401 from login, an anonymous request or a previous session is not a logout.
api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const config = error.config;
      if (config && isOurApi(config.baseURL, config.url) && !isPublicAuth(config.url)) {
        const sent = config.headers.get("Authorization");
        try {
          const current = readToken();
          if (current && sent === `Bearer ${current}`) {
            clearToken();
            window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
          }
        } catch { /* Storage may be unavailable; preserve the original error. */ }
      }
    }
    return Promise.reject(error);
  },
);

// Preserve the error contract used by productService and CartContext.
export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type ApiOptions = {
  method?: string;
  body?: unknown;
  headers?: HeadersInit;
  signal?: AbortSignal | null;
  cache?: RequestCache;
  timeout?: number;
};

function responseMessage(data: unknown, fallback: string): string {
  if (typeof data === "string") {
    try { data = JSON.parse(data); } catch { return fallback; }
  }
  if (typeof data !== "object" || data === null) return fallback;
  if ("errors" in data && Array.isArray(data.errors)) {
    const messages = data.errors.flatMap((entry: unknown) =>
      typeof entry === "object" && entry !== null && "message" in entry && typeof entry.message === "string"
        ? [entry.message] : []);
    // Preserve the primary server message, including checkout-key conflicts.
    if (messages.length) {
      return "message" in data && typeof data.message === "string"
        ? `${data.message}: ${messages.join("; ")}` : messages.join("; ");
    }
  }
  return "message" in data && typeof data.message === "string" ? data.message : fallback;
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (axios.isAxiosError(error)) {
    if (error.response) return responseMessage(error.response.data, `Yêu cầu thất bại (HTTP ${error.response.status}).`);
    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") return "Máy chủ phản hồi quá lâu. Vui lòng thử lại.";
    if (axios.isCancel(error)) return "Yêu cầu đã bị hủy.";
    return "Không thể kết nối đến máy chủ. Vui lòng thử lại.";
  }
  return error instanceof Error ? error.message : "Đã có lỗi xảy ra.";
}

export async function apiRequest<T>(path: string, options: ApiOptions = {}): Promise<T> {
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) {
    throw new Error("Đường dẫn API không hợp lệ.");
  }
  if (!API_BASE_URL) throw new ApiError("Thiếu VITE_API_URL trong file .env của Client.", 0);

  const { body, method, signal, cache, timeout, headers: customHeaders } = options;
  const headers = new Headers(customHeaders);
  headers.set("Accept", "application/json");
  if (body !== undefined) headers.set("Content-Type", "application/json");
  // Axios uses the browser's HTTP cache; force revalidation for stock/price checks.
  if (cache === "no-store" || cache === "no-cache" || cache === "reload") {
    headers.set("Cache-Control", "no-cache, no-store");
  }
  const requestHeaders: Record<string, string> = {};
  headers.forEach((value, key) => { requestHeaders[key] = value; });

  try {
    const response = await api.request<string>({
      url: path,
      method: method ?? "GET",
      data: body === undefined ? undefined : JSON.stringify(body),
      headers: requestHeaders,
      signal: signal ?? undefined,
      ...(timeout ? { timeout } : {}),
      // Keep parsing explicit so a proxy HTML fallback cannot look like valid data.
      responseType: "text",
      transformResponse: [(value: unknown) => value],
    });
    if (response.status === 204) return undefined as T;
    try {
      return JSON.parse(response.data) as T;
    } catch {
      throw new ApiError("Máy chủ trả về dữ liệu không đúng định dạng JSON.", response.status);
    }
  } catch (error) {
    if (signal?.aborted || axios.isCancel(error)) {
      throw new DOMException("Yêu cầu đã bị hủy.", "AbortError");
    }
    if (error instanceof ApiError) throw error;
    if (axios.isAxiosError(error)) {
      throw new ApiError(getErrorMessage(error), error.response?.status ?? 0);
    }
    throw error;
  }
}

export type HealthResponse = { status: "ok"; time: string };

export function getHealth(signal?: AbortSignal): Promise<HealthResponse> {
  return apiRequest<HealthResponse>("/health", { signal });
}

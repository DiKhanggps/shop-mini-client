import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "");

// One shared Axios instance, with its base URL supplied by Vite's environment.
export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: { Accept: "application/json" },
});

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

  const { body, method, signal, cache, headers: customHeaders } = options;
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

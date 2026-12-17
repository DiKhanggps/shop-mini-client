import { apiRequest } from "./api";
import type { AuthResponse, User } from "../types/auth";

export function login(email: string, password: string): Promise<AuthResponse> {
  return apiRequest<AuthResponse>("/auth/login", {
    method: "POST", body: { email, password },
  });
}

export function register(fullName: string, email: string, password: string): Promise<AuthResponse> {
  return apiRequest<AuthResponse>("/auth/register", {
    method: "POST", body: { fullName, email, password },
  });
}

export function getMe(signal?: AbortSignal): Promise<User> {
  return apiRequest<User>("/auth/me", { signal, cache: "no-store" });
}

export function changePassword(currentPassword: string, newPassword: string): Promise<{ message: string }> {
  return apiRequest<{ message: string }>("/auth/password", {
    method: "PUT", body: { currentPassword, newPassword },
  });
}

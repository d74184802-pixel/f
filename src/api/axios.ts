import axios, { type InternalAxiosRequestConfig } from "axios";
import { getAuthToken } from "@/src/lib/auth/session";
import { notifyUnauthorized } from "@/src/lib/auth/unauthorized";
import { getSafeApiErrorMessage, isUnauthorizedError } from "@/src/lib/security/safeError";

export const api = axios.create({
  baseURL: "",
  timeout: 20_000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    "X-Session-Mode": "cookie",
  },
});

/** Longer timeout for auth — backend may cold-start on Railway. */
export const AUTH_REQUEST_TIMEOUT_MS = 30_000;

const AUTH_SKIP_PATHS = [
  "/api/auth/send-registration-otp",
  "/api/auth/verify-registration-otp",
  "/api/auth/send-login-otp",
  "/api/auth/verify-login-otp",
  "/api/auth/forgot-password",
  "/api/auth/reset-password",
];

/** 401 on these paths must not clear the session (e.g. wrong admin passcode). */
const AUTH_NO_LOGOUT_ON_401 = [
  "/api/auth/send-login-otp",
  "/api/auth/verify-login-otp",
  "/api/auth/send-registration-otp",
  "/api/auth/verify-registration-otp",
  "/api/auth/admin/verify-passcode",
  "/api/auth/forgot-password",
  "/api/auth/reset-password",
];

function shouldAttachAuth(config: InternalAxiosRequestConfig): boolean {
  const url = config.url ?? "";
  return !AUTH_SKIP_PATHS.some((path) => url.includes(path));
}

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined" && /^\/api\/(auth\/(login|register)|rewards\/claim)$/.test(config.url ?? "")) {
    try {
      const key = "reward-device";
      const device = localStorage.getItem(key) || crypto.randomUUID();
      localStorage.setItem(key, device);
      config.headers.set("X-Reward-Device", device);
    } catch { /* Authentication stays available when browser storage is disabled. */ }
  }
  if (typeof window === "undefined" || !shouldAttachAuth(config)) {
    return config;
  }

  const token = getAuthToken();
  if (token && token !== "cookie-session") {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (isUnauthorizedError(error)) {
      const url = error.config?.url ?? "";
      const skipLogout = AUTH_NO_LOGOUT_ON_401.some((path) => url.includes(path));
      if (!skipLogout) {
        await notifyUnauthorized();
      }
    }

    return Promise.reject(error);
  },
);

/** @deprecated Use getSafeApiErrorMessage from @/src/lib/security/safeError */
export function getApiErrorMessage(error: unknown): string {
  return getSafeApiErrorMessage(error);
}

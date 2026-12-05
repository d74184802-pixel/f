/** Single source for client auth token storage (never log token values). */
export const AUTH_TOKEN_STORAGE_KEY = "Fastwin-auth-token";

export function getAuthToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  const stored = window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
  if (stored === "cookie-session") return stored;
  if (stored) {
    window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    window.localStorage.removeItem("Fastwin-auth");
    document.cookie = "Fastwin_token=; Max-Age=0; Path=/";
  }
  return null;
}

export function setAuthToken(token: string): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
  window.localStorage.removeItem("token");
}

export function clearAuthToken(): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
  window.localStorage.removeItem("token");
}

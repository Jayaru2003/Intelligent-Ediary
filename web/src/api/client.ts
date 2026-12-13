import axios from "axios";

export const TOKEN_KEY = "intelligent-ediary.token";
export const USER_EMAIL_KEY = "intelligent-ediary.user-email";

/** "Remember me" tokens live in localStorage; otherwise they end with the browser session. */
export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY);
}

export function clearStoredAuth() {
  for (const store of [localStorage, sessionStorage]) {
    store.removeItem(TOKEN_KEY);
    store.removeItem(USER_EMAIL_KEY);
  }
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      clearStoredAuth();
      if (window.location.pathname !== "/login") window.location.assign("/login");
    }
    return Promise.reject(error);
  },
);

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ detail?: string | { msg?: string }[] }>(error)) {
    const detail = error.response?.data.detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) {
      const messages = detail
        .map((issue) => issue.msg)
        .filter((message): message is string => Boolean(message));
      if (messages.length) return messages.join(". ");
    }
    if (error.response?.status === 0 || !error.response) {
      return "We couldn’t reach the server. Check your connection and try again.";
    }
  }
  return "Something went wrong. Please try again.";
}

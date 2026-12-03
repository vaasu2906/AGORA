import axios from "axios";

export const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:4005").replace(/\/+$/, "");

export function formatApiError(error, fallbackPrefix = "Request failed") {
  const serverMsg = error?.response?.data?.message || error?.response?.data?.error;
  if (serverMsg) return serverMsg;

  if (import.meta.env.PROD && !import.meta.env.VITE_API_URL) {
    return `${fallbackPrefix}: Backend API URL (VITE_API_URL) is not configured on this deployment.`;
  }
  if (!import.meta.env.VITE_API_URL) {
    return `${fallbackPrefix}. Ensure the local backend server is running on ${API_BASE_URL}.`;
  }
  return `${fallbackPrefix}: Could not reach backend (${API_BASE_URL}). If hosted on Render free tier, wait ~30s for wake-up and verify server/CORS status.`;
}

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function getStoredUser() {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredAuth(token, user) {
  if (token) localStorage.setItem("token", token);
  if (user) localStorage.setItem("user", JSON.stringify(user));
  window.dispatchEvent(new Event("storage"));
  window.dispatchEvent(new Event("local-storage-update"));
}

export function clearStoredAuth() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.dispatchEvent(new Event("storage"));
  window.dispatchEvent(new Event("local-storage-update"));
}

export default api;

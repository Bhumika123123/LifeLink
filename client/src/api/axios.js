import axios from "axios";

/**
 * One shared Axios instance for the whole app.
 *  - baseURL points at the Express API (VITE_API_URL in .env)
 *  - a request interceptor attaches the JWT from localStorage
 *  - a response interceptor turns errors into readable messages and
 *    logs the user out when the token has expired (401)
 */
// In development the API defaults to http://localhost:5000; in a production build served by Express it's same-origin.
export const API_ORIGIN = (import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? "http://localhost:5000" : "")).replace(/\/$/, "");
export const TOKEN_KEY = "lifelink_token";

const api = axios.create({
  baseURL: `${API_ORIGIN}/api`,
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message =
      error.response?.data?.message ||
      (error.code === "ECONNABORTED" ? "The server took too long to respond." : null) ||
      (!error.response ? "Can't reach the LifeLink server. Is the backend running?" : error.message);

    // Expired / invalid token -> let AuthContext log the user out
    if (status === 401 && localStorage.getItem(TOKEN_KEY)) {
      window.dispatchEvent(new Event("lifelink:unauthorized"));
    }

    return Promise.reject({ status, message, errors: error.response?.data?.errors || {} });
  }
);

/** Turns "/uploads/avatar.jpg" into a full URL on the API server. */
export const fileUrl = (p) => (!p ? "" : p.startsWith("http") ? p : `${API_ORIGIN}${p}`);

export default api;

import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

// Deployed backend API base URL
const getBaseUrl = () => {
  // Option 1: Live Deployed Hostinger Backend (Works everywhere: Tunnel, Cellular, Wifi, Emulator)
  // return "https://navajowhite-woodcock-206643.hostingersite.com/v1";

  // Option 2: Local Backend on Android Emulator
  return "https://minor-dynamic-revolution-entirely.trycloudflare.com/v1";

  // Option 3: Local Backend on Physical Phone (Must be on same Wi-Fi & run 'npx expo start')
  // return "http://10.59.87.54:3000/v1";
};

export const API_BASE_URL = getBaseUrl();

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
    "bypass-tunnel-reminder": "true",
  },
});

api.interceptors.request.use(
  async (config) => {
    try {
      config.headers["bypass-tunnel-reminder"] = "true";
      // Force API_BASE_URL to bypass any cached AsyncStorage values
      config.baseURL = API_BASE_URL;

      // Log outgoing API requests to console for debugging
      console.log(
        `[API Request] ${config.method?.toUpperCase()} to ${config.baseURL}${config.url}`,
      );

      const token = await AsyncStorage.getItem("auth_token");
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      if (config.headers) {
        config.headers["bypass-tunnel-reminder"] = "true";
      }
    } catch (e) {
      console.error("Error fetching custom API URL or token", e);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response && error.response.status === 401) {
      const requestUrl = error.config?.url || "";
      const isAuthRoute =
        requestUrl.includes("/auth/login-with-pin") ||
        requestUrl.includes("/auth/verify-otp") ||
        requestUrl.includes("/auth/login") ||
        requestUrl.includes("/auth/set-pin");

      if (!isAuthRoute) {
        console.warn(
          "[API Interceptor] 401 Unauthorized received. Logging out...",
        );
        try {
          await AsyncStorage.multiRemove([
            "auth_token",
            "user_identifier",
            "last_login_time",
          ]);
          const { useAuthStore } = require("@/store/auth");
          useAuthStore.getState().logout();
        } catch (err) {
          console.error("Failed to trigger automatic logout on 401", err);
        }
      }
    }
    return Promise.reject(error);
  },
);

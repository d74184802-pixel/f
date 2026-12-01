import axios from "axios";
import { env } from "@/src/config/env";

export const api = axios.create({
  baseURL: env.apiBaseUrl || "/api",
  timeout: 12_000,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  if (typeof window === "undefined") {
    return config;
  }

  const token = window.localStorage.getItem("Fastwin-auth-token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

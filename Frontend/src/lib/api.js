import axios from "axios";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

const api = axios.create({ baseURL: `${API_BASE_URL}/api/v1` });

export const errorMessage = (error, fallback = "Something went wrong. Please try again.") =>
  error?.response?.data?.message ||
  (error?.code === "ERR_NETWORK"
    ? "Could not reach the server. Please check your connection and try again."
    : fallback);

export default api;

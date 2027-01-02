import axios from "axios";
import { API_BASE_URL, errorMessage } from "@/lib/api";

// The login lives in cookies that page scripts cannot read. The browser sends
// them by itself because of withCredentials.
const adminApi = axios.create({ baseURL: `${API_BASE_URL}/api/v1`, withCredentials: true });

const LOGIN_PATH = "/admin";
const OPEN_ROUTES = ["/admin/login", "/admin/logout", "/admin/refresh-token"];
let refreshing = null;

// When the short login expires, renew it once and repeat the request. If that
// is not possible, go to the login page instead of showing empty screens.
adminApi.interceptors.response.use(undefined, async (error) => {
  const { config, response } = error;
  if (response?.status !== 401 || config.retried || OPEN_ROUTES.includes(config.url)) throw error;

  try {
    refreshing ??= adminApi.post("/admin/refresh-token").finally(() => {
      refreshing = null;
    });
    await refreshing;
  } catch (refreshError) {
    if (refreshError.response?.status === 401 && window.location.pathname !== LOGIN_PATH) {
      window.location.assign(LOGIN_PATH);
    }
    throw error;
  }
  return adminApi({ ...config, retried: true });
});

export { errorMessage };
export default adminApi;

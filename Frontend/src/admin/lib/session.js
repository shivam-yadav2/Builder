import adminApi from "./api";

// Older versions kept the login in a cookie that page scripts could read.
export const removeOldCookies = () => {
  for (const name of ["accessTokenAdmin", "refreshToken"]) {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  }
};

export const logout = async () => {
  await adminApi.post("/admin/logout");
};

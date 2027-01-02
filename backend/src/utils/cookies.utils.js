const { isProduction } = require("./env.utils.js");

const sameSite = () => (process.env.COOKIE_SAMESITE || "lax").toLowerCase();

// Page scripts cannot read these cookies, and browsers send them only over
// HTTPS in production ("none" always needs HTTPS).
const cookieOptions = () => ({
  httpOnly: true,
  secure: isProduction() || sameSite() === "none",
  sameSite: sameSite(),
  path: "/",
});

const TEN_DAYS = 10 * 24 * 60 * 60 * 1000;

const setSessionCookie = (res, name, token) =>
  res.cookie(name, token, { ...cookieOptions(), maxAge: TEN_DAYS });

const clearSessionCookies = (res) => {
  res.clearCookie("accessToken", cookieOptions());
  res.clearCookie("refreshToken", cookieOptions());
};

module.exports = { setSessionCookie, clearSessionCookies };

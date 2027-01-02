const rateLimit = require("express-rate-limit");
const { ApiError } = require("../utils/ApiError.utils.js");

const limiter = (minutes, limit, message, extra = {}) =>
  rateLimit({
    windowMs: minutes * 60 * 1000,
    limit,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: (req, res, next) => next(new ApiError(429, message)),
    ...extra,
  });

// Only failed logins count, so a busy admin is never locked out.
const loginLimiter = limiter(
  15,
  10,
  "Too many login attempts. Please try again in 15 minutes",
  {
    skipSuccessfulRequests: true,
  }
);

const leadLimiter = limiter(
  15,
  10,
  "Too many enquiries sent. Please try again later"
);

// Real visitors never see the "website" field. Bots that fill it in get a
// normal-looking answer, and nothing is saved.
const honeypot = (req, res, next) => {
  if (!req.body?.website) return next();
  return res
    .status(201)
    .json({ statusCode: 201, data: null, message: "Received", success: true });
};

// Login cookies are sent automatically, so state-changing requests that carry
// one must come from a website on the allowed list.
const csrfGuard = (allowedOrigins) => (req, res, next) => {
  const safe = ["GET", "HEAD", "OPTIONS"].includes(req.method);
  const hasSession = req.cookies?.accessToken || req.cookies?.refreshToken;
  if (safe || !hasSession || allowedOrigins.has(req.get("Origin")))
    return next();
  return next(new ApiError(403, "Request blocked: unknown website"));
};

module.exports = { loginLimiter, leadLimiter, honeypot, csrfGuard };

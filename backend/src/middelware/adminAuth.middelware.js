const jwt = require("jsonwebtoken");
const Admin = require("../models/auth.model.js");
const { ApiError } = require("../utils/ApiError.utils.js");
const { asyncHandler } = require("../utils/asyncHandler.utils.js");

const readAccessToken = (req) =>
  req.cookies?.accessToken ||
  req
    .get("Authorization")
    ?.replace(/^Bearer\s+/i, "")
    .trim();

const verifyAdminJwt = asyncHandler(async (req, res, next) => {
  const token = readAccessToken(req);
  if (!token) throw new ApiError(401, "Please log in");

  let payload;
  try {
    payload = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
  } catch {
    throw new ApiError(401, "Your session has expired. Please log in again");
  }

  const admin = await Admin.findById(payload._id).select(
    "-password -refreshToken"
  );
  // Logging out raises tokenVersion, which cancels every earlier token.
  if (!admin || payload.tokenVersion !== admin.tokenVersion) {
    throw new ApiError(401, "Your session has ended. Please log in again");
  }

  req.user = admin;
  next();
});

module.exports = { verifyAdminJwt, readAccessToken };

const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Admin = require("../models/auth.model.js");
const Gallery = require("../models/gallery.model.js");
const Home = require("../models/home.model.js");
const Land = require("../models/land.model.js");
const { readAccessToken } = require("../middelware/adminAuth.middelware.js");
const { ApiError } = require("../utils/ApiError.utils.js");
const { ApiResponse } = require("../utils/ApiResponse.utils.js");
const { asyncHandler } = require("../utils/asyncHandler.utils.js");
const {
  clearSessionCookies,
  setSessionCookie,
} = require("../utils/cookies.utils.js");
const { parseList } = require("../utils/media.utils.js");
const { requireOneOf, requireText } = require("../utils/validate.utils.js");

// Compared against when the email is unknown, so both cases take equally long.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 10);

const loginAdmin = asyncHandler(async (req, res) => {
  const email = requireText(req.body?.email, "Email", 254);
  const { password } = req.body;
  if (typeof password !== "string" || !password) {
    throw new ApiError(400, "Password is required");
  }

  const admin = await Admin.findOne({ email });
  const correct = admin
    ? await admin.isPasswordCorrect(password)
    : (await bcrypt.compare(password, DUMMY_HASH), false);
  if (!correct) throw new ApiError(401, "Incorrect email or password");

  const refreshToken = admin.generateRefreshToken();
  admin.refreshToken = Admin.hashToken(refreshToken);
  await admin.save();

  setSessionCookie(res, "accessToken", admin.generateAccessToken());
  setSessionCookie(res, "refreshToken", refreshToken);
  res.json(
    new ApiResponse(200, { admin: { email: admin.email } }, "Logged in")
  );
});

const getCurrentAdmin = (req, res) =>
  res.json(new ApiResponse(200, { email: req.user.email }, "Logged in"));

const refreshAccessToken = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) throw new ApiError(401, "Please log in");

  let payload;
  try {
    payload = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
  } catch {
    throw new ApiError(401, "Your session has expired. Please log in again");
  }

  const admin = await Admin.findById(payload._id);
  if (
    !admin ||
    payload.tokenVersion !== admin.tokenVersion ||
    Admin.hashToken(token) !== admin.refreshToken
  ) {
    throw new ApiError(401, "Your session has ended. Please log in again");
  }

  setSessionCookie(res, "accessToken", admin.generateAccessToken());
  res.json(new ApiResponse(200, { email: admin.email }, "Session renewed"));
});

// Works with an expired token too, so logging out never fails.
const logoutAdmin = asyncHandler(async (req, res) => {
  try {
    const payload = jwt.verify(
      readAccessToken(req) || "",
      process.env.ACCESS_TOKEN_SECRET,
      {
        ignoreExpiration: true,
      }
    );
    await Admin.updateOne(
      { _id: payload._id, tokenVersion: payload.tokenVersion },
      { $inc: { tokenVersion: 1 }, $unset: { refreshToken: 1 } }
    );
  } catch (error) {
    if (!(error instanceof jwt.JsonWebTokenError)) throw error;
  }
  clearSessionCookies(res);
  res.json(new ApiResponse(200, {}, "Logged out"));
});

const getAdminAllProperties = asyncHandler(async (req, res) => {
  const [lands, homes] = await Promise.all([
    Land.find({ isDelete: false }).sort({ createdAt: -1 }).lean(),
    Home.find({ isDelete: false }).sort({ createdAt: -1 }).lean(),
  ]);
  const properties = [
    ...lands.map((land) => ({ ...land, type: "Land" })),
    ...homes.map((home) => ({ ...home, type: "Home" })),
  ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(new ApiResponse(200, properties, "Properties fetched"));
});

// Marks a listing as sold and copies it into the public showcase.
const markPropertySold = asyncHandler(async (req, res) => {
  const { sold_date } = req.body;
  const id = requireText(req.body.id, "Property ID");
  const type = requireOneOf(req.body.type, ["Home", "Land"], "Property type");
  const sold_price = requireText(
    String(req.body.sold_price ?? ""),
    "Sold price"
  );
  if (!sold_date || Number.isNaN(Date.parse(sold_date))) {
    throw new ApiError(400, "A valid sold date is required");
  }

  const Model = type === "Land" ? Land : Home;
  // One atomic step, so two clicks cannot create two showcase items.
  const before = await Model.findOneAndUpdate(
    { _id: id, isDelete: false, status: { $ne: "Sold" } },
    { status: "Sold" }
  );
  if (!before)
    throw new ApiError(409, "Property not found, or already marked as sold");

  let gallery;
  try {
    gallery = await Gallery.create({
      category: "sold",
      name: before.title,
      location: before.location || before.fullAddress,
      description: before.description,
      images: before.images,
      tags: parseList(before.nearby),
      sold_price,
      sold_date,
    });
  } catch (error) {
    await Model.updateOne({ _id: id }, { status: before.status });
    throw error;
  }
  res.json(
    new ApiResponse(
      200,
      { gallery },
      "Property marked as sold and added to showcase"
    )
  );
});

module.exports = {
  loginAdmin,
  logoutAdmin,
  refreshAccessToken,
  getCurrentAdmin,
  getAdminAllProperties,
  markPropertySold,
};

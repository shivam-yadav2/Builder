const express = require("express");
const {
  getAdminAllProperties,
  getCurrentAdmin,
  loginAdmin,
  logoutAdmin,
  markPropertySold,
  refreshAccessToken,
} = require("../controllers/Admin.controller.js");
const { verifyAdminJwt } = require("../middelware/adminAuth.middelware.js");
const { loginLimiter } = require("../middelware/security.middelware.js");

const router = express.Router();

router.post("/login", loginLimiter, loginAdmin);
router.post("/logout", logoutAdmin);
router.post("/refresh-token", refreshAccessToken);

router.use(verifyAdminJwt);
router.get("/me", getCurrentAdmin);
router.get("/get-all-properties", getAdminAllProperties);
router.post("/mark-sold", markPropertySold);

module.exports = router;

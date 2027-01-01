const express = require("express");
const {
  getSite,
  updateBusiness,
  updatePage,
  updateSeo,
} = require("../controllers/site.controller.js");
const { verifyAdminJwt } = require("../middelware/adminAuth.middelware.js");
const { adminUpload } = require("../middelware/multer.middelware.js");

const router = express.Router();

router.get("/", getSite);
router.put("/business", verifyAdminJwt, updateBusiness);
router.put("/pages/:page", verifyAdminJwt, updatePage);
router.post(
  "/seo",
  adminUpload([{ name: "shareImage", maxCount: 1 }]),
  updateSeo
);

module.exports = router;

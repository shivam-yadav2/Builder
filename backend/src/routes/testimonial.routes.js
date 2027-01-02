const express = require("express");
const {
  createTestimonial,
  deleteTestimonial,
  getAllTestimonials,
  updateTestimonial,
} = require("../controllers/testimonial.controller.js");
const { verifyAdminJwt } = require("../middelware/adminAuth.middelware.js");
const { adminUpload } = require("../middelware/multer.middelware.js");

const router = express.Router();
const avatar = adminUpload([{ name: "avatar", maxCount: 1 }]);

router.get("/get-all", getAllTestimonials);

router.post("/add", avatar, createTestimonial);
router.post("/update", avatar, updateTestimonial);
router.post("/delete", verifyAdminJwt, deleteTestimonial);

module.exports = router;

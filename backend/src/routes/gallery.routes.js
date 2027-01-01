const express = require("express");
const {
  createGallery,
  deleteGallery,
  getAllGallery,
  getGalleryById,
  updateGallery,
} = require("../controllers/gallery.controller.js");
const { verifyAdminJwt } = require("../middelware/adminAuth.middelware.js");
const { adminUpload } = require("../middelware/multer.middelware.js");

const router = express.Router();
const media = adminUpload([{ name: "images", maxCount: 15 }], {
  allowVideo: true,
});

router.get("/get-all", getAllGallery);
router.post("/get-by-id", getGalleryById);

router.post("/add", media, createGallery);
router.post("/update", media, updateGallery);
router.post("/delete", verifyAdminJwt, deleteGallery);

module.exports = router;

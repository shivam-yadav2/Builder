const express = require("express");
const controller = require("../controllers/home.controller.js");
const { verifyAdminJwt } = require("../middelware/adminAuth.middelware.js");
const { adminUpload } = require("../middelware/multer.middelware.js");

const router = express.Router();
const images = [{ name: "images", maxCount: 15 }];

router.get("/get-home", controller.list);
router.get("/get-home-status", controller.listByStatus);
router.post("/home-detail", controller.detail);

router.post("/add-home", adminUpload(images), controller.create);
router.post("/update-home", adminUpload(images), controller.update);
router.post("/delete-home", verifyAdminJwt, controller.remove);

module.exports = router;

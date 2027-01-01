const express = require("express");
const controller = require("../controllers/land.controller.js");
const { verifyAdminJwt } = require("../middelware/adminAuth.middelware.js");
const { adminUpload } = require("../middelware/multer.middelware.js");

const router = express.Router();
const images = [{ name: "images", maxCount: 15 }];

router.get("/get-land", controller.list);
router.get("/get-land-status", controller.listByStatus);
router.post("/land-detail", controller.detail);

router.post("/add-land", adminUpload(images), controller.create);
router.post("/update-land", adminUpload(images), controller.update);
router.post("/delete-land", verifyAdminJwt, controller.remove);

module.exports = router;

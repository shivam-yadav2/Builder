const express = require("express");
const {
  createEnquiry,
  deleteEnquiry,
  getAllEnquiries,
  updateEnquiryStatus,
} = require("../controllers/enquiry.controller.js");
const { verifyAdminJwt } = require("../middelware/adminAuth.middelware.js");
const {
  honeypot,
  leadLimiter,
} = require("../middelware/security.middelware.js");

const router = express.Router();

// Visitors may only send an enquiry. Everything else needs an admin login.
router.post("/add-enquiry", leadLimiter, honeypot, createEnquiry);

router.use(verifyAdminJwt);
router.get("/get-enquiry", getAllEnquiries);
router.post("/update-status", updateEnquiryStatus);
router.post("/delete-enquiry", deleteEnquiry);

module.exports = router;

const express = require("express");
const { verifyAdminJwt } = require("../middelware/adminAuth.middelware.js");
const {
  honeypot,
  leadLimiter,
} = require("../middelware/security.middelware.js");

// Visitors may only send a lead. Everything else needs an admin login.
const createLeadRouter = (controller) => {
  const router = express.Router();
  router.post("/add", leadLimiter, honeypot, controller.create);

  router.use(verifyAdminJwt);
  router.get("/getAll", controller.list);
  router.patch("/updateStatus/:id", controller.updateStatus);
  router.delete("/delete/:id", controller.remove);
  return router;
};

module.exports = { createLeadRouter };

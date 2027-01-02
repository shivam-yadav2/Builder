const controller = require("../controllers/sellFilter.controller.js");
const { createLeadRouter } = require("./lead.routes.js");

module.exports = createLeadRouter(controller);

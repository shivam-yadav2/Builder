const controller = require("../controllers/rentFilter.controller.js");
const { createLeadRouter } = require("./lead.routes.js");

module.exports = createLeadRouter(controller);

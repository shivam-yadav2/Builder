const controller = require("../controllers/constructFilter.controller.js");
const { createLeadRouter } = require("./lead.routes.js");

module.exports = createLeadRouter(controller);

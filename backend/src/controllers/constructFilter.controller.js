const ConstructionFilter = require("../models/constructfilter.model.js");
const {
  requirePhone,
  requirePositiveNumber,
  requireText,
} = require("../utils/validate.utils.js");
const { createLeadController } = require("./lead.controller.js");

module.exports = createLeadController(
  ConstructionFilter,
  "Construction",
  (body) => ({
    plotArea: requirePositiveNumber(body.plotArea, "Plot area"),
    constructionArea: requirePositiveNumber(
      body.constructionArea,
      "Construction area"
    ),
    budget: requirePositiveNumber(body.budget, "Budget"),
    location: requireText(body.location, "Location"),
    name: requireText(body.name, "Name", 100),
    number: requirePhone(body.number),
  })
);

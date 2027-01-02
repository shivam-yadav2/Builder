const SellFilter = require("../models/sellfilter.model.js");
const {
  requireOneOf,
  requirePhone,
  requirePositiveNumber,
  requireText,
} = require("../utils/validate.utils.js");
const { createLeadController } = require("./lead.controller.js");

module.exports = createLeadController(SellFilter, "Sales", (body) => ({
  type: requireOneOf(body.type, ["home", "land"], "Type"),
  location: requireText(body.location, "Location"),
  area: requirePositiveNumber(body.area, "Area"),
  budget: requirePositiveNumber(body.budget, "Budget"),
  name: requireText(body.name, "Name", 100),
  number: requirePhone(body.number),
}));

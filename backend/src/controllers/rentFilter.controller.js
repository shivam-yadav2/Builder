const RentFilter = require("../models/rentfilter.model.js");
const {
  requireOneOf,
  requirePhone,
  requirePositiveNumber,
  requireText,
} = require("../utils/validate.utils.js");
const { createLeadController } = require("./lead.controller.js");

module.exports = createLeadController(RentFilter, "Rent", (body) => ({
  type: requireOneOf(body.type || "home", ["home"], "Type"),
  propertyType: requireOneOf(
    body.propertyType,
    ["residential", "commercial"],
    "Property type"
  ),
  location: requireText(body.location, "Location"),
  budget: requirePositiveNumber(body.budget, "Budget"),
  name: requireText(body.name, "Name", 100),
  number: requirePhone(body.number),
}));

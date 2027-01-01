const Land = require("../models/land.model.js");
const { createListingController } = require("./listing.controller.js");

module.exports = createListingController({
  Model: Land,
  type: "Land",
  numberFields: ["landArea", "unitPrice"],
});

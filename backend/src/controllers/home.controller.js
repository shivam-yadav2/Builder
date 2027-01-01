const Home = require("../models/home.model.js");
const { requireOneOf } = require("../utils/validate.utils.js");
const { createListingController } = require("./listing.controller.js");

module.exports = createListingController({
  Model: Home,
  type: "Home",
  numberFields: [
    "landArea",
    "unitPrice",
    "rooms",
    "bedrooms",
    "kitchen",
    "bathrooms",
    "floor",
    "buildYear",
    "carpetArea",
    "parkingSlots",
  ],
  finish: (data, body) => {
    const home = { ...data };
    // The full asking price, worked out here so the two can never disagree.
    if (home.unitPrice !== undefined) home.totalPrice = home.unitPrice;
    if (body.park !== undefined) home.park = String(body.park) === "true";
    if (home.parkingSlots !== undefined)
      home.park = Number(home.parkingSlots) > 0;
    if (body.propertyFor) {
      home.propertyFor = requireOneOf(
        body.propertyFor,
        ["residencial", "commercial"],
        "Property use"
      );
    }
    return home;
  },
});

const mongoose = require("mongoose");

const HomeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    location: { type: String, required: true },
    description: { type: String },
    fullAddress: { type: String },
    pincode: { type: String },
    state: { type: String },
    city: { type: String, required: true },
    locality: { type: String },
    landmark: { type: String },
    locationLink: { type: String },
    // Optional text for search results. Made from the listing when empty.
    seoTitle: { type: String },
    seoDescription: { type: String },
    landArea: {
      type: Number,
      required: true,
      min: [0, "Land area cannot be negative"],
    },
    images: [{ type: String, required: true }],
    nearby: [{ type: String }],
    amenities: [{ type: String }],
    // For homes, unitPrice holds the full asking price (the admin form has always
    // called it "Total Price"). totalPrice is kept equal to it by the controller.
    unitPrice: {
      type: Number,
      required: true,
      min: [0, "Price cannot be negative"],
    },
    totalPrice: {
      type: Number,
      required: true,
      min: [0, "Price cannot be negative"],
    },
    isFeatured: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["Available", "Sold", "Pending"],
      default: "Available",
    },
    propertyType: { type: String, default: "sale" },
    rooms: { type: Number, min: 0 },
    bedrooms: { type: Number, min: 0 },
    kitchen: { type: Number, min: 0 },
    bathrooms: { type: Number, min: 0 },
    floor: { type: Number, min: 0 },
    park: { type: Boolean, default: false },
    parkingSlots: { type: Number, min: [0, "Parking cannot be negative"] },
    carpetArea: { type: Number, min: [0, "Carpet area cannot be negative"] },
    buildYear: { type: Number, min: 0 },
    isDelete: { type: Boolean, default: false, index: true },
    propertyFor: {
      type: String,
      enum: ["residencial", "commercial"],
      default: "residencial",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Home", HomeSchema);

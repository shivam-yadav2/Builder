const mongoose = require("mongoose");

const LandSchema = new mongoose.Schema(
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
    // Price per sq ft. The full price is unitPrice x landArea.
    unitPrice: {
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
    isDelete: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Land", LandSchema);

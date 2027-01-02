const mongoose = require("mongoose");
const { Schema } = mongoose;

const EnquirySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    phone: {
      type: String, // text, so a leading + or 0 is kept
      required: true,
    },
    email: {
      type: String,
    },
    budget: {
      type: Number,
      min: [0, "Budget cannot be negative"],
    },
    message: {
      type: String,
    },
    status: {
      type: String,
      enum: ["New", "Contacted", "Closed"],
      default: "New",
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Enquiry", EnquirySchema);

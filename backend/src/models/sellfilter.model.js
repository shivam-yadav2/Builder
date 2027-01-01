const mongoose = require("mongoose");
const { LEAD_STATUSES } = require("../constants/leads.js");

const SellFilterSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["home", "land"], required: true },
    location: { type: String, required: true },
    area: { type: Number, required: true },
    budget: { type: Number, required: true },
    name: { type: String, required: true },
    number: { type: String, required: true },
    status: {
      type: String,
      enum: LEAD_STATUSES,
      default: "new",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("SellFilter", SellFilterSchema);

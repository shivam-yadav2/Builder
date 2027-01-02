const mongoose = require("mongoose");

const text = { type: String, trim: true };

// One document holds everything about the website that an admin can change.
const SiteSchema = new mongoose.Schema(
  {
    key: { type: String, default: "site", unique: true },
    business: {
      name: text,
      phone: text,
      whatsapp: text,
      email: text,
      address: text,
      region: text,
      mapLink: text,
      hours: text,
      facebook: text,
      instagram: text,
      youtube: text,
      twitter: text,
      linkedin: text,
    },
    seo: {
      siteUrl: text,
      shareImage: text,
    },
    // Page key (see PAGES in site.controller.js) to its search settings.
    pages: {
      type: Map,
      of: new mongoose.Schema(
        { title: text, description: text, hidden: Boolean },
        { _id: false }
      ),
      default: {},
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Site", SiteSchema);

const Gallery = require("../models/gallery.model.js");
const Home = require("../models/home.model.js");
const Land = require("../models/land.model.js");
const Site = require("../models/site.model.js");
const { ApiError } = require("../utils/ApiError.utils.js");
const { ApiResponse } = require("../utils/ApiResponse.utils.js");
const { asyncHandler } = require("../utils/asyncHandler.utils.js");
const { uploadedPaths } = require("../utils/media.utils.js");
const {
  optionalEmail,
  optionalText,
  requirePhone,
} = require("../utils/validate.utils.js");

// Pages whose search settings can be changed. Keep in step with
// Frontend/src/lib/pages.js.
const PAGES = {
  home: "/",
  about: "/about",
  property: "/property",
  projects: "/projects",
  gallery: "/gallery",
  contact: "/contact",
  privacy: "/privacy",
  terms: "/terms",
};

const LINKS = [
  "mapLink",
  "facebook",
  "instagram",
  "youtube",
  "twitter",
  "linkedin",
];

const readLink = (value, label) => {
  const link = optionalText(value, label, 500);
  if (!link) return "";
  let url;
  try {
    url = new URL(link);
  } catch {
    throw new ApiError(
      400,
      `${label} must be a full link starting with https://`
    );
  }
  if (!["http:", "https:"].includes(url.protocol)) {
    throw new ApiError(
      400,
      `${label} must be a full link starting with https://`
    );
  }
  return link;
};

const readBusiness = (body) => ({
  name: optionalText(body.name, "Business name", 100) ?? "",
  phone: body.phone ? requirePhone(body.phone, "Phone number") : "",
  whatsapp: body.whatsapp ? requirePhone(body.whatsapp, "WhatsApp number") : "",
  email: optionalEmail(body.email) ?? "",
  address: optionalText(body.address, "Address", 200) ?? "",
  region: optionalText(body.region, "State and country", 100) ?? "",
  hours: optionalText(body.hours, "Opening hours", 100) ?? "",
  ...Object.fromEntries(
    LINKS.map((name) => [name, readLink(body[name], name)])
  ),
});

const save = (changes) =>
  Site.findOneAndUpdate({ key: "site" }, changes, {
    upsert: true,
    returnDocument: "after",
    runValidators: true,
    setDefaultsOnInsert: true,
  });

const toPublic = (site) => {
  const {
    business = {},
    seo = {},
    pages = {},
  } = site?.toObject({ flattenMaps: true }) || {};
  return { business, seo, pages };
};

const getSite = asyncHandler(async (req, res) => {
  res.json(
    new ApiResponse(
      200,
      toPublic(await Site.findOne({ key: "site" })),
      "Site fetched"
    )
  );
});

const updateBusiness = asyncHandler(async (req, res) => {
  const site = await save({ $set: { business: readBusiness(req.body || {}) } });
  res.json(new ApiResponse(200, toPublic(site), "Business details saved"));
});

const updatePage = asyncHandler(async (req, res) => {
  const { page } = req.params;
  if (!Object.hasOwn(PAGES, page)) throw new ApiError(404, "Unknown page");
  const site = await save({
    $set: {
      [`pages.${page}`]: {
        title: optionalText(req.body?.title, "Title", 120) ?? "",
        description:
          optionalText(req.body?.description, "Description", 320) ?? "",
        hidden: req.body?.hidden === true,
      },
    },
  });
  res.json(new ApiResponse(200, toPublic(site), "Page saved"));
});

const updateSeo = asyncHandler(async (req, res) => {
  const changes = {};
  if (req.body?.siteUrl !== undefined) {
    const link = readLink(req.body.siteUrl, "Website address");
    changes["seo.siteUrl"] = link && new URL(link).origin;
  }
  const [image] = uploadedPaths(req, "shareImage");
  if (image) changes["seo.shareImage"] = image;
  const site = await save({ $set: changes });
  res.json(new ApiResponse(200, toPublic(site), "Search settings saved"));
});

const escapeXml = (value) =>
  String(value).replace(
    /[<>&'"]/g,
    (char) =>
      ({
        "<": "&lt;",
        ">": "&gt;",
        "&": "&amp;",
        "'": "&apos;",
        '"': "&quot;",
      })[char]
  );

// Lists every public page and available listing for search engines. It is always
// up to date, because it is built from the database on each request.
const getSitemap = asyncHandler(async (req, res) => {
  const filter = { isDelete: false, status: "Available" };
  const [site, homes, lands, photos] = await Promise.all([
    Site.findOne({ key: "site" }),
    Home.find(filter).select("images updatedAt").lean(),
    Land.find(filter).select("images updatedAt").lean(),
    Gallery.findOne({ isDeleted: false })
      .sort({ updatedAt: -1 })
      .select("updatedAt")
      .lean(),
  ]);
  const { seo, pages } = toPublic(site);
  const base = (seo.siteUrl || process.env.SITE_URL || "").replace(/\/+$/, "");
  if (!base)
    throw new ApiError(404, "Set the website address in the admin panel first");

  const api = `${req.protocol}://${req.get("host")}`;
  const entry = (path, updatedAt, images = []) =>
    [
      "<url>",
      `<loc>${escapeXml(base + path)}</loc>`,
      updatedAt
        ? `<lastmod>${new Date(updatedAt).toISOString()}</lastmod>`
        : "",
      ...images
        .filter((image) => !/\.(mp4|webm|ogg)$/i.test(image))
        .slice(0, 10)
        .map(
          (image) =>
            `<image:image><image:loc>${escapeXml(`${api}/${image}`)}</image:loc></image:image>`
        ),
      "</url>",
    ].join("");

  const urls = [
    ...Object.entries(PAGES)
      .filter(([page]) => !pages[page]?.hidden)
      .map(([page, path]) =>
        entry(
          path,
          ["projects", "gallery"].includes(page) ? photos?.updatedAt : undefined
        )
      ),
    ...homes.map((home) =>
      entry(`/property-details/Home/${home._id}`, home.updatedAt, home.images)
    ),
    ...lands.map((land) =>
      entry(`/property-details/Land/${land._id}`, land.updatedAt, land.images)
    ),
  ];
  res
    .type("application/xml")
    .set("Cache-Control", "public, max-age=3600")
    .send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${urls.join("")}</urlset>`
    );
});

module.exports = { getSite, updateBusiness, updatePage, updateSeo, getSitemap };

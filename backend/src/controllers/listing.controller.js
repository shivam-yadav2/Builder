const { ApiError } = require("../utils/ApiError.utils.js");
const { ApiResponse } = require("../utils/ApiResponse.utils.js");
const { asyncHandler } = require("../utils/asyncHandler.utils.js");
const {
  mergeImages,
  parseList,
  uploadedPaths,
} = require("../utils/media.utils.js");
const {
  optionalText,
  requireOneOf,
  requirePositiveNumber,
  requireText,
} = require("../utils/validate.utils.js");

const STATUSES = ["Available", "Sold", "Pending"];
const INTENTS = ["sale", "rent", "both"];

const REQUIRED_TEXT = ["title", "location", "city"];
// Empty is fine for these, so a listing can go live with only the basics.
const OPTIONAL_TEXT = {
  fullAddress: 300,
  pincode: 10,
  state: 100,
  locality: 200,
  landmark: 200,
  description: 5000,
  seoTitle: 120,
  seoDescription: 320,
};
const REQUIRED_NUMBERS = { landArea: "Area", unitPrice: "Price" };

const readLocationLink = (value) => {
  const link = optionalText(value, "Location link", 1000);
  if (link && !/^https?:\/\//i.test(link)) {
    throw new ApiError(
      400,
      "Location link must start with http:// or https://"
    );
  }
  return link ?? "";
};

// Copies only known fields from the request, so a caller cannot set internal
// ones such as isDelete. `numberFields` differ between homes and land.
const readListing = (body, numberFields, isNew) => {
  const data = {};
  for (const field of REQUIRED_TEXT) {
    if (isNew || body[field] !== undefined)
      data[field] = requireText(body[field], field, 300);
  }
  for (const [field, max] of Object.entries(OPTIONAL_TEXT)) {
    if (body[field] !== undefined)
      data[field] = optionalText(body[field], field, max) ?? "";
  }
  for (const [field, label] of Object.entries(REQUIRED_NUMBERS)) {
    if (isNew || body[field] !== undefined)
      data[field] = requirePositiveNumber(body[field], label);
  }
  for (const field of numberFields) {
    // An emptied box clears the saved number.
    if (body[field] !== undefined)
      data[field] = body[field] === "" ? undefined : body[field];
  }
  for (const field of ["nearby", "amenities"]) {
    if (body[field] !== undefined) data[field] = parseList(body[field]);
  }
  if (body.locationLink !== undefined)
    data.locationLink = readLocationLink(body.locationLink);
  if (body.status) data.status = requireOneOf(body.status, STATUSES, "Status");
  if (body.propertyType) {
    // "buy" was sent by an older edit form and means "sale".
    const intent = body.propertyType === "buy" ? "sale" : body.propertyType;
    data.propertyType = requireOneOf(intent, INTENTS, "Listing type");
  }
  if (body.isFeatured !== undefined)
    data.isFeatured = String(body.isFeatured) === "true";
  return data;
};

// Homes and land share every route, so the handlers are created once per model.
const createListingController = ({
  Model,
  type,
  numberFields = [],
  finish = (data) => data,
}) => {
  const find = (filter) =>
    Model.find({ isDelete: false, ...filter })
      .sort({ createdAt: -1 })
      .lean();
  const withType = (listing) => ({ ...listing, type });

  return {
    create: asyncHandler(async (req, res) => {
      const data = finish(readListing(req.body, numberFields, true), req.body);
      data.images = uploadedPaths(req);
      if (!data.images.length)
        throw new ApiError(400, "Please add at least one image");

      const duplicate = await Model.exists({
        title: data.title,
        location: data.location,
        isDelete: false,
      });
      if (duplicate) {
        throw new ApiError(
          409,
          "A listing with this title and location already exists"
        );
      }
      const listing = await Model.create(data);
      res.status(201).json(new ApiResponse(201, listing, "Listing created"));
    }),

    list: asyncHandler(async (req, res) => {
      res.json(
        new ApiResponse(200, (await find()).map(withType), "Listings fetched")
      );
    }),

    listByStatus: asyncHandler(async (req, res) => {
      const status = requireOneOf(req.query.status, STATUSES, "Status");
      res.json(
        new ApiResponse(
          200,
          (await find({ status })).map(withType),
          "Listings fetched"
        )
      );
    }),

    detail: asyncHandler(async (req, res) => {
      const id = requireText(req.body?.id, "Listing ID");
      const listing = await Model.findOne({ _id: id, isDelete: false }).lean();
      if (!listing) throw new ApiError(404, "Listing not found");
      res.json(new ApiResponse(200, withType(listing), "Listing fetched"));
    }),

    update: asyncHandler(async (req, res) => {
      const id = requireText(req.body?.id, "Listing ID");
      const listing = await Model.findOne({ _id: id, isDelete: false });
      if (!listing) throw new ApiError(404, "Listing not found");

      const images = mergeImages(
        listing.images,
        req.body.keepImages,
        uploadedPaths(req)
      );
      if (!images.length)
        throw new ApiError(400, "A listing must have at least one image");
      if (images.length > 15)
        throw new ApiError(400, "A listing can have at most 15 images");

      listing.set({
        ...finish(readListing(req.body, numberFields, false), req.body),
        images,
      });
      await listing.save({ validateModifiedOnly: true });
      res.json(new ApiResponse(200, listing, "Listing updated"));
    }),

    remove: asyncHandler(async (req, res) => {
      const id = requireText(req.body?.id, "Listing ID");
      const listing = await Model.findOneAndUpdate(
        { _id: id, isDelete: false },
        { isDelete: true }
      );
      if (!listing) throw new ApiError(404, "Listing not found");
      res.json(new ApiResponse(200, null, "Listing deleted"));
    }),
  };
};

module.exports = { createListingController };

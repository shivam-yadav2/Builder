const Gallery = require("../models/gallery.model.js");
const { ApiError } = require("../utils/ApiError.utils.js");
const { ApiResponse } = require("../utils/ApiResponse.utils.js");
const { asyncHandler } = require("../utils/asyncHandler.utils.js");
const {
  mergeImages,
  parseList,
  uploadedPaths,
} = require("../utils/media.utils.js");
const { optionalText, requireText } = require("../utils/validate.utils.js");

const readDate = (value, label) => {
  if (Number.isNaN(Date.parse(value)))
    throw new ApiError(400, `${label} is not a valid date`);
  return value;
};

// Fields that depend on the category. Undefined fields are left unchanged.
const readCategoryFields = (category, body) =>
  category === "construction"
    ? {
        project_type: optionalText(body.project_type, "Project type") ?? "",
        area: optionalText(body.area, "Area") ?? "",
        completed_date: body.completed_date
          ? readDate(body.completed_date, "Completed date")
          : undefined,
      }
    : {
        sold_price: requireText(body.sold_price, "Sold price"),
        sold_date: readDate(
          requireText(body.sold_date, "Sold date"),
          "Sold date"
        ),
      };

// Only sold properties must have a name and location.
const readPlace = (category, body) => {
  const read = category === "construction" ? optionalText : requireText;
  return {
    name: read(body.name, "Name") ?? "",
    location: read(body.location, "Location") ?? "",
  };
};

const readGallery = (category, body) => ({
  ...readPlace(category, body),
  description: optionalText(body.description, "Description", 5000) ?? "",
  tags: parseList(body.tags),
  ...readCategoryFields(category, body),
});

const createGallery = asyncHandler(async (req, res) => {
  const category =
    req.body.category === "construction" ? "construction" : "sold";
  const images = uploadedPaths(req);
  if (!images.length)
    throw new ApiError(400, "Please add at least one image or video");
  const gallery = await Gallery.create({
    ...readGallery(category, req.body),
    category,
    images,
  });
  res.status(201).json(new ApiResponse(201, gallery, "Showcase item created"));
});

const getAllGallery = asyncHandler(async (req, res) => {
  const filter = { isDeleted: false };
  // Older items have no category and count as sold.
  if (req.query.category === "construction") filter.category = "construction";
  if (req.query.category === "sold") filter.category = { $ne: "construction" };
  const gallery = await Gallery.find(filter).sort({ createdAt: -1 }).lean();
  res.json(new ApiResponse(200, gallery, "Showcase items fetched"));
});

const getGalleryById = asyncHandler(async (req, res) => {
  const id = requireText(req.body?.id, "Showcase item ID");
  const gallery = await Gallery.findOne({ _id: id, isDeleted: false }).lean();
  if (!gallery) throw new ApiError(404, "Showcase item not found");
  res.json(new ApiResponse(200, gallery, "Showcase item fetched"));
});

const updateGallery = asyncHandler(async (req, res) => {
  const id = requireText(req.body?.id, "Showcase item ID");
  const gallery = await Gallery.findOne({ _id: id, isDeleted: false });
  if (!gallery) throw new ApiError(404, "Showcase item not found");

  const images = mergeImages(
    gallery.images,
    req.body.keepImages,
    uploadedPaths(req)
  );
  if (!images.length)
    throw new ApiError(400, "Please keep or add at least one image or video");
  if (images.length > 15)
    throw new ApiError(400, "An item can have at most 15 files");

  gallery.set({ ...readGallery(gallery.category, req.body), images });
  await gallery.save({ validateModifiedOnly: true });
  res.json(new ApiResponse(200, gallery, "Showcase item updated"));
});

const deleteGallery = asyncHandler(async (req, res) => {
  const id = requireText(req.body?.id, "Showcase item ID");
  const gallery = await Gallery.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { isDeleted: true }
  );
  if (!gallery) throw new ApiError(404, "Showcase item not found");
  res.json(new ApiResponse(200, {}, "Showcase item deleted"));
});

module.exports = {
  createGallery,
  getAllGallery,
  getGalleryById,
  updateGallery,
  deleteGallery,
};

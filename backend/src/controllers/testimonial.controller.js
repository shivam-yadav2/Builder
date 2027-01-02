const Testimonial = require("../models/testimonial.model.js");
const { ApiError } = require("../utils/ApiError.utils.js");
const { ApiResponse } = require("../utils/ApiResponse.utils.js");
const { asyncHandler } = require("../utils/asyncHandler.utils.js");
const { uploadedPaths } = require("../utils/media.utils.js");
const { optionalText, requireText } = require("../utils/validate.utils.js");

const readTestimonial = (req) => {
  const rating = Number(req.body.rating || 5);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new ApiError(400, "Rating must be a whole number from 1 to 5");
  }
  const [avatar] = uploadedPaths(req, "avatar");
  return {
    name: requireText(req.body.name, "Name", 100),
    role: optionalText(req.body.role, "Role", 100) || "Customer",
    rating,
    text: requireText(req.body.text, "Testimonial", 2000),
    ...(avatar ? { avatar } : {}),
  };
};

const createTestimonial = asyncHandler(async (req, res) => {
  const testimonial = await Testimonial.create(readTestimonial(req));
  res
    .status(201)
    .json(new ApiResponse(201, testimonial, "Testimonial created"));
});

const getAllTestimonials = asyncHandler(async (req, res) => {
  const testimonials = await Testimonial.find({ isDeleted: false })
    .sort({ createdAt: -1 })
    .lean();
  res.json(new ApiResponse(200, testimonials, "Testimonials fetched"));
});

const updateTestimonial = asyncHandler(async (req, res) => {
  const id = requireText(req.body?.id, "Testimonial ID");
  const testimonial = await Testimonial.findOneAndUpdate(
    { _id: id, isDeleted: false },
    readTestimonial(req),
    { returnDocument: "after", runValidators: true }
  );
  if (!testimonial) throw new ApiError(404, "Testimonial not found");
  res.json(new ApiResponse(200, testimonial, "Testimonial updated"));
});

const deleteTestimonial = asyncHandler(async (req, res) => {
  const id = requireText(req.body?.id, "Testimonial ID");
  const testimonial = await Testimonial.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { isDeleted: true }
  );
  if (!testimonial) throw new ApiError(404, "Testimonial not found");
  res.json(new ApiResponse(200, {}, "Testimonial deleted"));
});

module.exports = {
  createTestimonial,
  getAllTestimonials,
  updateTestimonial,
  deleteTestimonial,
};

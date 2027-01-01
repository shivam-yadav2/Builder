const Enquiry = require("../models/enquiry.model.js");
const { ApiError } = require("../utils/ApiError.utils.js");
const { ApiResponse } = require("../utils/ApiResponse.utils.js");
const { asyncHandler } = require("../utils/asyncHandler.utils.js");
const {
  optionalEmail,
  optionalText,
  requireOneOf,
  requirePhone,
  requirePositiveNumber,
  requireText,
} = require("../utils/validate.utils.js");

const STATUSES = ["New", "Contacted", "Closed"];

const createEnquiry = asyncHandler(async (req, res) => {
  const { name, phone, email, message, budget } = req.body || {};
  const enquiry = await Enquiry.create({
    name: requireText(name, "Name", 100),
    phone: requirePhone(phone),
    email: optionalEmail(email),
    message: optionalText(message, "Message", 2000),
    budget:
      budget === undefined || budget === ""
        ? undefined
        : requirePositiveNumber(budget, "Budget"),
  });
  res
    .status(201)
    .json(new ApiResponse(201, { _id: enquiry._id }, "Enquiry received"));
});

const getAllEnquiries = asyncHandler(async (req, res) => {
  const enquiries = await Enquiry.find({ isDeleted: false }).sort({
    createdAt: -1,
  });
  res.json(new ApiResponse(200, enquiries, "Enquiries fetched"));
});

const updateEnquiryStatus = asyncHandler(async (req, res) => {
  const id = requireText(req.body?.id, "Enquiry ID");
  const status = requireOneOf(req.body.status, STATUSES, "Status");
  const enquiry = await Enquiry.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { status },
    { returnDocument: "after" }
  );
  if (!enquiry) throw new ApiError(404, "Enquiry not found");
  res.json(new ApiResponse(200, enquiry, "Status updated"));
});

const deleteEnquiry = asyncHandler(async (req, res) => {
  const id = requireText(req.body?.id, "Enquiry ID");
  const enquiry = await Enquiry.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { isDeleted: true }
  );
  if (!enquiry) throw new ApiError(404, "Enquiry not found");
  res.json(new ApiResponse(200, null, "Enquiry deleted"));
});

module.exports = {
  createEnquiry,
  getAllEnquiries,
  updateEnquiryStatus,
  deleteEnquiry,
};

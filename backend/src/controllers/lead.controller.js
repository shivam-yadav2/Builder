const { LEAD_STATUSES } = require("../constants/leads.js");
const { ApiError } = require("../utils/ApiError.utils.js");
const { ApiResponse } = require("../utils/ApiResponse.utils.js");
const { asyncHandler } = require("../utils/asyncHandler.utils.js");
const { requireOneOf } = require("../utils/validate.utils.js");

// Sales, rent and construction leads behave the same and differ only in their
// model and fields, so they share these handlers.
const createLeadController = (Model, label, readFields) => ({
  // Status is set by staff only, so it is never read from the public form.
  create: asyncHandler(async (req, res) => {
    const lead = await Model.create(readFields(req.body || {}));
    res
      .status(201)
      .json(
        new ApiResponse(201, { _id: lead._id }, `${label} enquiry received`)
      );
  }),

  list: asyncHandler(async (req, res) => {
    const leads = await Model.find().sort({ createdAt: -1 }).lean();
    res.json(new ApiResponse(200, leads, `${label} enquiries fetched`));
  }),

  updateStatus: asyncHandler(async (req, res) => {
    const status = requireOneOf(req.body?.status, LEAD_STATUSES, "Status");
    const lead = await Model.findByIdAndUpdate(
      req.params.id,
      { status },
      { returnDocument: "after", runValidators: true }
    );
    if (!lead) throw new ApiError(404, `${label} enquiry not found`);
    res.json(new ApiResponse(200, lead, "Status updated"));
  }),

  remove: asyncHandler(async (req, res) => {
    const lead = await Model.findByIdAndDelete(req.params.id);
    if (!lead) throw new ApiError(404, `${label} enquiry not found`);
    res.json(new ApiResponse(200, {}, `${label} enquiry deleted`));
  }),
});

module.exports = { createLeadController };

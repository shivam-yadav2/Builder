const multer = require("multer");
const { ApiError } = require("../utils/ApiError.utils.js");
const { removeUploads } = require("../utils/media.utils.js");

const UPLOAD_MESSAGES = {
  LIMIT_UNEXPECTED_FILE:
    "You uploaded too many files. Please check the maximum for this form",
  LIMIT_FILE_SIZE: "One of the files is too large (images 10 MB, videos 50 MB)",
  LIMIT_FILE_COUNT: "You uploaded too many files. The maximum is 15",
};

const describe = (err) => {
  if (err instanceof ApiError) return [err.statusCode, err.message, err.errors];
  if (err instanceof multer.MulterError) {
    return [400, UPLOAD_MESSAGES[err.code] || "File upload failed"];
  }
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors || {}).map((e) => e.message);
    return [400, messages.join(", ") || "Validation failed", messages];
  }
  if (err.name === "CastError") return [400, `Invalid value for "${err.path}"`];
  if (err.code === 11000) {
    const fields = Object.keys(err.keyValue || {}).join(", ");
    return [
      409,
      fields
        ? `A record with this ${fields} already exists`
        : "Duplicate entry",
    ];
  }
  if (err.type === "entity.parse.failed")
    return [400, "The request body is not valid JSON"];
  if (err.type === "entity.too.large") return [413, "The request is too large"];
  return [500, "Something went wrong. Please try again"];
};

// eslint-disable-next-line no-unused-vars
const errorHandler = async (err, req, res, next) => {
  await removeUploads(req);
  const [statusCode, message, errors = []] = describe(err);
  // Details stay in the server log and never reach the browser.
  if (statusCode >= 500) console.error(err);
  if (res.headersSent) return res.end();
  return res
    .status(statusCode)
    .json({ statusCode, message, success: false, errors, data: null });
};

const notFound = (req, res, next) => next(new ApiError(404, "Not found"));

module.exports = { errorHandler, notFound };

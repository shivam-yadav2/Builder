const { ApiError } = require("./ApiError.utils.js");

// Returns a trimmed string, or throws a clear 400. Rejecting non-strings also
// stops database operators such as {"$gt": ""} from reaching a query.
const requireText = (value, label, max = 200) => {
  if (typeof value !== "string" || !value.trim()) {
    throw new ApiError(400, `${label} is required`);
  }
  const text = value.trim();
  if (text.length > max) {
    throw new ApiError(400, `${label} must be ${max} characters or fewer`);
  }
  return text;
};

const optionalText = (value, label, max = 200) =>
  value === undefined || value === null || value === ""
    ? undefined
    : requireText(value, label, max);

const requirePositiveNumber = (value, label) => {
  const number =
    typeof value === "string" && value.trim() ? Number(value) : value;
  if (typeof number !== "number" || !Number.isFinite(number) || number <= 0) {
    throw new ApiError(400, `${label} must be a positive number`);
  }
  return number;
};

// Accepts numbers typed with spaces, dashes, dots or brackets and stores only
// digits with an optional leading "+".
const requirePhone = (value, label = "Phone number") => {
  const raw = typeof value === "number" ? String(value) : value;
  const phone = requireText(raw, label, 30).replace(/[\s().-]/g, "");
  if (!/^\+?\d{10,15}$/.test(phone)) {
    throw new ApiError(400, `Please enter a valid ${label.toLowerCase()}`);
  }
  return phone;
};

const optionalEmail = (value) => {
  const email = optionalText(value, "Email", 254);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError(400, "Please enter a valid email address");
  }
  return email;
};

const requireOneOf = (value, allowed, label) => {
  if (!allowed.includes(value)) {
    throw new ApiError(400, `${label} must be one of: ${allowed.join(", ")}`);
  }
  return value;
};

module.exports = {
  requireText,
  optionalText,
  requirePositiveNumber,
  requirePhone,
  optionalEmail,
  requireOneOf,
};

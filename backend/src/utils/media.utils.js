const fs = require("fs/promises");

const parseList = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value.flatMap(parseList);
  }
  if (typeof value !== "string") return [];
  const text = value.trim();
  if (!text) return [];
  try {
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed))
      return parsed.filter((v) => typeof v === "string" && v);
  } catch {
    // Not JSON, so treat it as comma separated.
  }
  return text
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

const toPublicPath = (file) => `temp/${file.filename}`;

const uploadedPaths = (req, field = "images") =>
  (req.files?.[field] || []).map(toPublicPath);

// Works out the image list after an edit. The order of keepImages is kept, and
// "new:0" stands for the first uploaded file, so a new photo can be the cover.
// Only images that already belong to the record can be kept, so a request
// cannot point at arbitrary paths.
const mergeImages = (current, keepImages, added) => {
  if (keepImages === undefined) return [...current, ...added];
  const ordered = parseList(keepImages)
    .map((image) => {
      const position = /^new:(\d+)$/.exec(image);
      if (position) return added[Number(position[1])];
      return current.includes(image) ? image : undefined;
    })
    .filter(Boolean);
  return [...new Set([...ordered, ...added])];
};

// Removes files saved during a request that then failed.
const removeUploads = async (req) => {
  const files = Object.values(req.files || {}).flat();
  await Promise.all(files.map((file) => fs.unlink(file.path).catch(() => {})));
};

module.exports = {
  parseList,
  toPublicPath,
  uploadedPaths,
  mergeImages,
  removeUploads,
};

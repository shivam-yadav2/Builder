const crypto = require("crypto");
const fs = require("fs");
const fsp = require("fs/promises");
const path = require("path");
const multer = require("multer");
const { ApiError } = require("../utils/ApiError.utils.js");
const { verifyAdminJwt } = require("./adminAuth.middelware.js");

const UPLOAD_DIR = path.join(__dirname, "../../public/temp");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const MB = 1024 * 1024;
const MAX_IMAGE_SIZE = 10 * MB;
const MAX_VIDEO_SIZE = 50 * MB;

const startsWith = (buffer, bytes, offset = 0) =>
  buffer.subarray(offset, offset + bytes.length).equals(Buffer.from(bytes));
const text = (buffer, start, end) => buffer.toString("latin1", start, end);

// The saved extension comes from this table, never from the uploaded name.
// `matches` checks the first bytes, because the declared type can be faked.
const TYPES = {
  "image/jpeg": {
    ext: ".jpg",
    matches: (b) => startsWith(b, [0xff, 0xd8, 0xff]),
  },
  "image/png": {
    ext: ".png",
    matches: (b) => startsWith(b, [0x89, 0x50, 0x4e, 0x47]),
  },
  "image/webp": {
    ext: ".webp",
    matches: (b) => text(b, 0, 4) === "RIFF" && text(b, 8, 12) === "WEBP",
  },
  "image/avif": {
    ext: ".avif",
    matches: (b) => /^ftyp(avif|avis|mif1)/.test(text(b, 4, 12)),
  },
  "video/mp4": { ext: ".mp4", matches: (b) => text(b, 4, 8) === "ftyp" },
  "video/webm": {
    ext: ".webm",
    matches: (b) => startsWith(b, [0x1a, 0x45, 0xdf, 0xa3]),
  },
  "video/ogg": { ext: ".ogg", matches: (b) => text(b, 0, 4) === "OggS" },
};

const isVideo = (type) => type.startsWith("video/");

const storage = multer.diskStorage({
  destination: UPLOAD_DIR,
  filename: (req, file, cb) =>
    cb(
      null,
      `${file.fieldname}-${Date.now()}-${crypto.randomUUID()}${TYPES[file.mimetype].ext}`
    ),
});

const createUpload = (allowVideo) =>
  multer({
    storage,
    limits: {
      fileSize: allowVideo ? MAX_VIDEO_SIZE : MAX_IMAGE_SIZE,
      files: 15,
    },
    fileFilter: (req, file, cb) => {
      const allowed =
        TYPES[file.mimetype] && (allowVideo || !isVideo(file.mimetype));
      if (allowed) return cb(null, true);
      return cb(
        new ApiError(
          400,
          allowVideo
            ? "Only JPG, PNG, WebP, AVIF, MP4, WebM and OGG files are allowed"
            : "Only JPG, PNG, WebP and AVIF images are allowed"
        )
      );
    },
  });

const checkContents = async (req, res, next) => {
  try {
    for (const file of Object.values(req.files || {}).flat()) {
      const handle = await fsp.open(file.path);
      const { buffer } = await handle.read(Buffer.alloc(16), 0, 16, 0);
      await handle.close();
      if (!TYPES[file.mimetype].matches(buffer)) {
        throw new ApiError(
          400,
          `"${file.originalname}" is not a valid image or video`
        );
      }
      if (!isVideo(file.mimetype) && file.size > MAX_IMAGE_SIZE) {
        throw new ApiError(400, "Images must be 10 MB or smaller");
      }
    }
    next();
  } catch (error) {
    next(error);
  }
};

// Login is checked before a single byte is written to disk. Failed requests
// have their files removed by the error handler.
const adminUpload = (fields, { allowVideo = false } = {}) => [
  verifyAdminJwt,
  createUpload(allowVideo).fields(fields),
  checkContents,
];

module.exports = { adminUpload };

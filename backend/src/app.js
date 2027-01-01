const path = require("path");
const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const helmet = require("helmet");
const { getSitemap } = require("./controllers/site.controller.js");
const { csrfGuard } = require("./middelware/security.middelware.js");
const {
  errorHandler,
  notFound,
} = require("./middelware/errorHandler.middelware.js");
const { isProduction } = require("./utils/env.utils.js");

const app = express();

// Needed so rate limits see each visitor's address instead of the proxy's.
app.set(
  "trust proxy",
  Number(process.env.TRUST_PROXY ?? (isProduction() ? 1 : 0))
);

const LOCAL_ORIGINS = ["http://localhost:5173", "http://localhost:5174"];
const LIVE_ORIGINS = [
  "https://samadhaangroups.co.in",
  "https://www.samadhaangroups.co.in",
  "https://rsusb2sbuildersconstructions.com",
  "https://www.rsusb2sbuildersconstructions.com",
];
// Add more with the CORS_ORIGINS environment variable (comma separated).
const extraOrigins = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const allowedOrigins = new Set([
  ...LIVE_ORIGINS,
  ...(isProduction() ? [] : LOCAL_ORIGINS),
  ...extraOrigins,
]);

app.use(
  helmet({
    // The website is on another address and must be able to show uploaded media.
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);
app.use(
  cors({
    // Unknown origins simply get no CORS headers, so browsers block them.
    origin: (origin, callback) =>
      callback(null, !origin || allowedOrigins.has(origin)),
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(cookieParser());
app.use(csrfGuard(allowedOrigins));
app.use(
  express.static(path.join(__dirname, "../public"), {
    maxAge: "30d",
    index: false,
  })
);

app.get("/", (req, res) => res.json({ message: "Server is up and running!" }));

app.use("/api/v1/admin", require("./routes/admin.routes.js"));
app.use("/api/v1/enquiry", require("./routes/enquiry.routes.js"));
app.use(
  "/api/v1/constructionFilter",
  require("./routes/constructionFilter.routes.js")
);
app.use("/api/v1/rentFilter", require("./routes/rentFilter.routes.js"));
app.use("/api/v1/sellFilter", require("./routes/sellFilter.routes.js"));
app.use("/api/v1/land", require("./routes/land.routes.js"));
app.use("/api/v1/home", require("./routes/home.routes.js"));
app.use("/api/v1/gallery", require("./routes/gallery.routes.js"));
app.use("/api/v1/testimonial", require("./routes/testimonial.routes.js"));
app.use("/api/v1/site", require("./routes/site.routes.js"));
app.get("/sitemap.xml", getSitemap);

app.use(notFound);
app.use(errorHandler);

module.exports = app;

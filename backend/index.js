// Compatibility shim: newer Node versions removed the deprecated `SlowBuffer`
// API, which an old transitive dependency of jsonwebtoken still references at
// load time. It must run before anything requires jsonwebtoken.
const nodeBuffer = require("buffer");
if (!nodeBuffer.SlowBuffer) {
  nodeBuffer.SlowBuffer = nodeBuffer.Buffer;
}

// Load environment variables before requiring the app, which reads them.
require("dotenv").config({ path: require("path").join(__dirname, ".env") });

const connectDB = require("./src/db/config.db.js");
const { checkEnv } = require("./src/utils/env.utils.js");
const app = require("./src/app.js");

const startServer = async () => {
  try {
    checkEnv();
    await connectDB();
    const port = process.env.PORT || 4000;
    app.listen(port, () => console.log(`Server is running on port ${port}`));
  } catch (err) {
    console.error("Server failed to start:", err.message);
    process.exit(1);
  }
};

startServer();

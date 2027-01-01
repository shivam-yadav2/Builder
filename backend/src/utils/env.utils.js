const REQUIRED = ["URI", "ACCESS_TOKEN_SECRET", "REFRESH_TOKEN_SECRET"];

const isProduction = () => process.env.NODE_ENV === "production";

const checkEnv = () => {
  const missing = REQUIRED.filter((name) => !process.env[name]);
  if (missing.length) {
    throw new Error(`Missing environment variables: ${missing.join(", ")}`);
  }
};

module.exports = { checkEnv, isProduction };

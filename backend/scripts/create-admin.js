// Creates an admin, or changes the password of an existing one and ends all of
// their open sessions. Run it from the backend folder:
//   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='a long password' npm run create-admin
require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const mongoose = require("mongoose");
const Admin = require("../src/models/auth.model.js");

const run = async () => {
  const email = process.env.ADMIN_EMAIL?.trim();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 12) {
    throw new Error(
      "Set ADMIN_EMAIL, and ADMIN_PASSWORD with at least 12 characters"
    );
  }
  await mongoose.connect(process.env.URI);
  const admin = (await Admin.findOne({ email })) || new Admin({ email });
  const isNew = admin.isNew;
  admin.password = password;
  admin.refreshToken = undefined;
  admin.tokenVersion = (admin.tokenVersion || 0) + 1;
  await admin.save();
  console.log(
    isNew ? `Created admin ${email}` : `Changed the password for ${email}`
  );
};

run()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());

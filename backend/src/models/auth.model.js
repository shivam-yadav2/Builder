const crypto = require("crypto");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

const AdminSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, trim: true, unique: true },
    password: { type: String, required: [true, "Password is required"] },
    // Only a hash is stored, so a database leak does not expose live sessions.
    refreshToken: { type: String },
    tokenVersion: { type: Number, default: 0 },
  },
  { timestamps: true }
);

AdminSchema.pre("save", async function hashPassword() {
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, 10);
  }
});

AdminSchema.statics.hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

AdminSchema.methods.isPasswordCorrect = function isPasswordCorrect(password) {
  return bcrypt.compare(password, this.password);
};

AdminSchema.methods.generateAccessToken = function generateAccessToken() {
  return jwt.sign(
    { _id: this._id, email: this.email, tokenVersion: this.tokenVersion },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: process.env.ACCESS_TOKEN_EXPIRY || "1h" }
  );
};

AdminSchema.methods.generateRefreshToken = function generateRefreshToken() {
  return jwt.sign(
    {
      _id: this._id,
      tokenVersion: this.tokenVersion,
      jti: crypto.randomUUID(),
    },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: process.env.REFRESH_TOKEN_EXPIRY || "10d" }
  );
};

module.exports = mongoose.model("Admin", AdminSchema);

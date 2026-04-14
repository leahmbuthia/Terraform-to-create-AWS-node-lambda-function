const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid");

const UserSchema = new mongoose.Schema({
  userId: { type: String, default: uuidv4 },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  welcomeEmailSent: { type: Boolean, default: false },
  resetPassword: { type: String, default: null },
  resetRequestedAt: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now },
  resetToken: String,
resetTokenExpiry: Date
});

module.exports = mongoose.models.User || mongoose.model("User", UserSchema);
const bcrypt = require("bcryptjs");
const User = require("../models/User.model");
const generateToken = require("../utils/generateToken");

// PUT /api/auth/account updates only the signed-in administrator.
module.exports = async function updateAccount(req, res) {
  res.set("Cache-Control", "no-store");
  const fail = (status, message) => res.status(status).json({ success: false, message });
  const { name, email, currentPassword, newPassword = "", confirmPassword = "" } = req.body || {};
  if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
    return fail(400, "Enter a name up to 100 characters long.");
  }
  const address = typeof email === "string" ? email.trim().toLowerCase() : "";
  if (address.length > 254 || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(address)) {
    return fail(400, "Enter a valid email address.");
  }
  if (typeof currentPassword !== "string" || !currentPassword) {
    return fail(400, "Enter your current password.");
  }
  if (typeof newPassword !== "string" || newPassword !== confirmPassword) {
    return fail(400, "The new passwords do not match.");
  }
  if (newPassword && (!newPassword.trim() || Array.from(newPassword).length < 15)) {
    return fail(400, "Use at least 15 characters for your new password.");
  }
  if (newPassword && bcrypt.truncates(newPassword)) {
    return fail(400, "Use a shorter password. The limit is 72 bytes.");
  }

  try {
    const user = await User.findOne({ _id: req.user._id, role: "admin" })
      .select("+password +sessionVersion");
    if (!user || user.sessionVersion !== req.user.sessionVersion) {
      return fail(401, "Please sign in again.");
    }
    if (!(await user.comparePassword(currentPassword))) {
      return fail(400, "Your current password is incorrect.");
    }
    if (newPassword && newPassword === currentPassword) {
      return fail(400, "Choose a different password.");
    }

    const credentialsChanged = address !== user.email || Boolean(newPassword);
    if (!credentialsChanged && name.trim() === user.name) {
      return fail(400, "Make a change before saving.");
    }
    user.name = name.trim();
    user.email = address;
    if (newPassword) user.password = newPassword;
    if (credentialsChanged) user.sessionVersion = (user.sessionVersion ?? 0) + 1;

    // The model hashes modified passwords. Its version check prevents concurrent overwrites.
    await user.save();
    if (credentialsChanged) generateToken(res, user._id, user.role, user.sessionVersion);
    res.json({
      success: true,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar },
    });
  } catch (error) {
    if (error.code === 11000) return fail(409, "That email address is already in use.");
    if (error.name === "VersionError") return fail(409, "Account updated elsewhere. Refresh and try again.");
    return fail(500, "Could not update your account. Please try again.");
  }
};

const express = require("express");
const User = require("../models/User");
const requireAuth = require("../middleware/requireAuth");
const { validateProfile } = require("../utils/profile");

const router = express.Router();
router.use(requireAuth);

function publicUser(user) {
  return { id: String(user._id), fullName: user.fullName, email: user.email, role: user.role };
}

router.get("/", async (req, res) => {
  try {
    const users = await User.find({ isActive: true }).select("fullName role email").sort({ fullName: 1 });
    res.json({ success: true, users: users.map(user => {
      const result = { id: String(user._id), fullName: user.fullName, role: user.role };
      return req.user.role === "admin" || String(req.user._id) === result.id
        ? { ...result, email: user.email } : result;
    }) });
  } catch {
    res.status(500).json({ success: false, message: "Unable to load users." });
  }
});

router.get("/me", (req, res) => res.json({ success: true, user: publicUser(req.user) }));

router.put("/me", async (req, res) => {
  try {
    const result = validateProfile(req.body);
    if (result.error) return res.status(400).json({ success: false, message: result.error });
    const user = await User.findOne({ _id: req.user._id, isActive: true }).select("+password");
    if (!user || !(await user.comparePassword(result.currentPassword))) {
      return res.status(403).json({ success: false, message: "Current password is incorrect." });
    }
    user.fullName = result.fullName;
    user.email = result.email;
    if (result.newPassword) user.password = result.newPassword;
    await user.save();
    res.json({ success: true, user: publicUser(user), message: "Profile updated successfully." });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ success: false, message: "Email is already in use." });
    res.status(500).json({ success: false, message: "Unable to update profile." });
  }
});

router.delete("/me", async (req, res) => {
  try {
    const password = req.body?.currentPassword;
    if (typeof password !== "string" || !password) {
      return res.status(400).json({ success: false, message: "Enter your current password." });
    }
    const user = await User.findOne({ _id: req.user._id, isActive: true }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      return res.status(403).json({ success: false, message: "Current password is incorrect." });
    }
    await User.updateOne({ _id: user._id }, { $set: { isActive: false } });
    res.clearCookie("sems_token", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" });
    res.json({ success: true, message: "Account deleted. Sign-in is disabled." });
  } catch {
    res.status(500).json({ success: false, message: "Unable to delete account." });
  }
});

module.exports = router;

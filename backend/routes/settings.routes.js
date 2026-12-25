const express = require("express");
const { getSettings, updateSettings } = require("../controllers/settings.controller");
const { protect } = require("../middleware/auth.middleware");
const { admin } = require("../middleware/admin.middleware");

const router = express.Router();

const Settings = require("../models/Settings.model");
router.get("/store", async (_req, res) => {
  try {
    const fields = "storeName currency deliveryFee discountPercent -_id";
    const store = await Settings.findOne({}).select(fields).lean();
    res.json(store || {});
  } catch {
    res.status(500).json({ message: "Store preferences unavailable" });
  }
});

// Admin Routes
router.get("/", protect, admin, getSettings);
router.put("/", protect, admin, updateSettings);

module.exports = router;

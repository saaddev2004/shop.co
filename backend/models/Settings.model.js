const mongoose = require("mongoose");

const settingsSchema = new mongoose.Schema(
  {
    storeName: {
      type: String,
      default: "LOOMFORM",
    },
    currency: {
      type: String,
      default: "PKR (Rs.)",
    },
    deliveryFee: {
      type: Number,
      default: 15,
    },
    discountPercent: {
      type: Number,
      default: 20,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, store) {
        // Show the current brand for legacy defaults without rewriting saved settings.
        if (typeof store.storeName === "string" && /^shop[. ]?co$/i.test(store.storeName.trim())) {
          store.storeName = "LOOMFORM";
        }
        return store;
      },
    },
  },
);

const Settings = mongoose.model("Settings", settingsSchema);

module.exports = Settings;

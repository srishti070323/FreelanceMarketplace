const mongoose = require("mongoose");

const gigSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },

    price: { type: Number, required: true, min: 0 },
    deliveryTime: { type: Number, required: true, min: 1 },

    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    totalReviews: { type: Number, default: 0, min: 0 },

    // (C) Future ready (optional — abhi use nahi kar rahe)
    // coverImage: { type: String, default: "" },
    // tags: { type: [String], default: [] },
    // status: { type: String, enum: ["active", "paused"], default: "active" },
  },
  { timestamps: true }
);

// ✅ (A) Text search index (faster search)
gigSchema.index({ title: "text", description: "text", category: "text" });

module.exports = mongoose.model("Gig", gigSchema);
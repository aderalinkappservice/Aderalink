const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      required: false,
    },
    targetUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    rating: {
      type: Number,
      required: [true, "Please provide a rating between 1 and 5"],
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      required: [true, "Please add a review comment"],
      trim: true,
      maxlength: 1000,
    },
  },
  { timestamps: true }
);

// Prevent same reviewer reviewing same property twice
reviewSchema.index({ property: 1, reviewer: 1 }, { unique: true, sparse: true });
// Index for fetching reviews
reviewSchema.index({ property: 1, createdAt: -1 });
reviewSchema.index({ targetUser: 1, createdAt: -1 });

module.exports = mongoose.model("Review", reviewSchema);


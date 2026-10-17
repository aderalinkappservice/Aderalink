const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
  {
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      required: false,
    },
    reportedUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
    },
    reason: {
      type: String,
      required: true,
      enum: [
        "fraud_scam",
        "harassment",
        "offensive_behavior",
        "spam",
        "fake_listing",
        "scam_payment_request",
        "misleading_photos",
        "unreachable_landlord",
        "extortion_or_threat",
        "other",
      ],
      default: "other",
    },
    description: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["pending", "investigating", "resolved", "dismissed"],
      default: "pending",
    },
    adminNotes: {
      type: String,
    },
  },
  { timestamps: true }
);

reportSchema.index({ status: 1 });
reportSchema.index({ property: 1 });
reportSchema.index({ reporter: 1 });
reportSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Report", reportSchema);


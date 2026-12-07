const mongoose = require("mongoose");

const emailQuotaSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  count: {
    type: Number,
    default: 0,
  },
  lastSentAt: {
    type: Date,
    default: Date.now,
  },
  // Automatically expires and resets 24 hours (86400s) after the first OTP in the window
  windowStart: {
    type: Date,
    default: Date.now,
    expires: 86400,
  },
});

module.exports = mongoose.model("EmailQuota", emailQuotaSchema);

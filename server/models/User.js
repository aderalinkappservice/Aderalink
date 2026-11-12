const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please add a name"],
    },
    email: {
      type: String,
      required: [true, "Please add an email"],
      unique: true,
    },
    password: {
      type: String,
      required: [true, "Please add a password"],
    },
    role: {
      type: [String],
      enum: ["tenant", "landlord"],
      default: ["tenant"],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    lastLogin: {
      type: Date,
    },
    phone: {
      type: String,
    },
    avatar: {
      type: String,
    },
    bookmarks: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Property",
      },
    ],
    bio: {
      type: String,
      default: "",
    },
    location: {
      region: {
        type: String,
        default: "",
      },
      city: {
        type: String,
        default: "",
      },
      neighborhood: {
        type: String,
        default: "",
      },
      village: {
        type: String,
        default: "",
      },
      zone: {
        type: String,
        default: "",
      },
      formatted: {
        type: String,
        default: "",
      },
    },
    isIdentityVerified: {
      type: Boolean,
      default: false,
    },
    verification: {
      status: {
        type: String,
        enum: ["unverified", "pending", "approved", "rejected"],
        default: "unverified",
      },
      documentUrl: {
        type: String,
      },
      documentType: {
        type: String,
        default: "kebele_id",
      },
      submittedAt: {
        type: Date,
      },
      reviewedAt: {
        type: Date,
      },
      adminFeedback: {
        type: String,
        default: "",
      },
    },
    averageRating: {
      type: Number,
      default: 0,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);

const User = require("../models/User");
const Property = require("../models/Property");
const cloudinary = require("../config/cloudinary");
const { sendFarewellEmail } = require("../config/mailer");
const bcrypt = require("bcryptjs");

const normalizePhone = (value) => {
  if (!value) return "";
  const digits = String(value).replace(/\D/g, "");
  if (digits.startsWith("251") && digits.length === 12) {
    return `+${digits}`;
  }
  if (digits.length === 9) {
    return `+251${digits}`;
  }
  return null;
};

// @desc    Upload user avatar
// @route   POST /api/users/avatar
// @access  Private
const uploadUserAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No image uploaded" });
    }

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "home-renting-app/avatars",
          transformation: [{ width: 300, height: 300, crop: "fill" }],
        },
        (error, uploaded) => {
          if (error) {
            reject(error);
            return;
          }
          resolve(uploaded);
        }
      );

      stream.end(req.file.buffer);
    });

    const user = await User.findById(req.user._id);
    if (user) {
      user.avatar = result.secure_url;
      await user.save();
    }

    res.json({
      url: result.secure_url,
      publicId: result.public_id,
      message: "Avatar uploaded successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update logged-in user profile
// @route   PUT /api/users/me
// @access  Private
const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const {
      name,
      email,
      phone,
      avatar,
      bio,
      location,
      emergencyContact,
      payoutDetails,
      preferences,
    } = req.body || {};

    if (email && email !== user.email) {
      const normalizedEmail = String(email).toLowerCase().trim();
      const existing = await User.findOne({ email: normalizedEmail });
      if (existing && existing._id.toString() !== user._id.toString()) {
        return res.status(400).json({ message: "Email already in use" });
      }
      user.email = normalizedEmail;
    }

    if (name !== undefined) user.name = String(name).trim();
    if (bio !== undefined) user.bio = String(bio).trim();
    if (location !== undefined) {
      if (typeof location === "object" && location !== null) {
        user.location = {
          region: String(location.region || "").trim(),
          city: String(location.city || "").trim(),
          neighborhood: String(location.neighborhood || location.zone || "").trim(),
          village: String(location.village || "").trim(),
          zone: String(location.zone || location.neighborhood || "").trim(),
          formatted: String(
            location.formatted ||
              [
                location.village,
                location.neighborhood || location.zone,
                location.city,
                location.region,
              ]
                .filter(Boolean)
                .join(", ")
          ).trim(),
        };
      } else if (typeof location === "string") {
        user.location = {
          region: "",
          city: "",
          neighborhood: "",
          village: "",
          zone: "",
          formatted: location.trim(),
        };
      }
    }
    if (phone !== undefined) {
      const normalizedPhone = normalizePhone(phone);
      if (phone && !normalizedPhone) {
        return res.status(400).json({
          message: "Phone number must be in the format +251XXXXXXXXX",
        });
      }
      user.phone = normalizedPhone;
    }
    if (avatar !== undefined) {
      if (typeof avatar === "string" && avatar.startsWith("data:image/")) {
        return res.status(400).json({
          message: "Base64 avatars are not supported. Please use the avatar upload endpoint.",
        });
      }
      user.avatar = avatar;
    }

    if (emergencyContact !== undefined && typeof emergencyContact === "object" && emergencyContact !== null) {
      user.emergencyContact = {
        name: String(emergencyContact.name || "").trim(),
        phone: String(emergencyContact.phone || "").trim(),
        relationship: String(emergencyContact.relationship || "").trim(),
      };
    }

    if (payoutDetails !== undefined && typeof payoutDetails === "object" && payoutDetails !== null) {
      user.payoutDetails = {
        bankName: String(payoutDetails.bankName || "Commercial Bank of Ethiopia (CBE)").trim(),
        accountNumber: String(payoutDetails.accountNumber || "").trim(),
        accountName: String(payoutDetails.accountName || "").trim(),
      };
    }

    if (preferences !== undefined && typeof preferences === "object" && preferences !== null) {
      user.preferences = {
        twoFactorEnabled: Boolean(preferences.twoFactorEnabled),
        phonePrivacy: Boolean(preferences.phonePrivacy),
        readReceipts: preferences.readReceipts !== undefined ? Boolean(preferences.readReceipts) : true,
        emailAlerts: preferences.emailAlerts !== undefined ? Boolean(preferences.emailAlerts) : true,
        smsAlerts: preferences.smsAlerts !== undefined ? Boolean(preferences.smsAlerts) : true,
        soundAlerts: preferences.soundAlerts !== undefined ? Boolean(preferences.soundAlerts) : true,
      };
    }

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      phone: updatedUser.phone,
      avatar: updatedUser.avatar,
      bio: updatedUser.bio,
      location: updatedUser.location,
      isIdentityVerified: updatedUser.isIdentityVerified,
      verification: updatedUser.verification,
      emergencyContact: updatedUser.emergencyContact,
      payoutDetails: updatedUser.payoutDetails,
      preferences: updatedUser.preferences,
    });
  } catch (error) {
    console.error("Update user error:", error);
    res.status(500).json({ message: "Failed to update user. Please try again." });
  }
};

// @desc    Get user bookmarked properties
// @route   GET /api/users/bookmarks
// @access  Private
const getUserBookmarks = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: "bookmarks",
      populate: {
        path: "owner",
        select: "name email phone avatar",
      },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const validBookmarks = (user.bookmarks || []).filter(Boolean);
    if (validBookmarks.length !== (user.bookmarks || []).length) {
      user.bookmarks = validBookmarks.map((b) => b._id);
      await user.save();
    }

    res.json(validBookmarks);
  } catch (error) {
    console.error("Get bookmarks error:", error);
    res.status(500).json({ message: "Failed to fetch bookmarks. Please try again." });
  }
};

// @desc    Get user bookmarked property IDs
// @route   GET /api/users/bookmarks/ids
// @access  Private
const getUserBookmarkIds = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("bookmarks");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    const ids = (user.bookmarks || []).map((id) => id.toString());
    res.json(ids);
  } catch (error) {
    console.error("Get bookmark IDs error:", error);
    res.status(500).json({ message: "Failed to fetch bookmark IDs. Please try again." });
  }
};

// @desc    Toggle bookmark a property
// @route   POST /api/users/bookmarks/:id
// @access  Private
const toggleBookmark = async (req, res) => {
  try {
    const propertyId = req.params.id;
    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.bookmarks = user.bookmarks || [];
    const index = user.bookmarks.findIndex(
      (bId) => bId.toString() === propertyId
    );

    let isBookmarked = false;
    if (index > -1) {
      user.bookmarks.splice(index, 1);
      isBookmarked = false;
    } else {
      user.bookmarks.push(propertyId);
      isBookmarked = true;
    }

    await user.save();

    res.json({
      isBookmarked,
      bookmarks: user.bookmarks.map((id) => id.toString()),
      message: isBookmarked
        ? "Property added to bookmarks"
        : "Property removed from bookmarks",
    });
  } catch (error) {
    console.error("Update bookmark error:", error);
    res.status(500).json({ message: "Failed to update bookmark. Please try again." });
  }
};

// @desc    Remove bookmark for a property
// @route   DELETE /api/users/bookmarks/:id
// @access  Private
const removeBookmark = async (req, res) => {
  try {
    const propertyId = req.params.id;
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.bookmarks = (user.bookmarks || []).filter(
      (bId) => bId.toString() !== propertyId
    );
    await user.save();

    res.json({
      isBookmarked: false,
      bookmarks: user.bookmarks.map((id) => id.toString()),
      message: "Property removed from bookmarks",
    });
  } catch (error) {
    console.error("Remove bookmark error:", error);
    res.status(500).json({ message: "Failed to remove bookmark. Please try again." });
  }
};

// @desc    Delete logged-in user profile & clean up associated listings/assets
// @route   DELETE /api/users/profile
// @access  Private
const deleteUserAccount = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const userId = user._id;
    const userEmail = user.email;
    const userName = user.name;

    // 1. Find user's listings and clean up any Cloudinary images
    const userProperties = await Property.find({ owner: userId });
    const userPropertyIds = userProperties.map((p) => p._id);

    for (const prop of userProperties) {
      if (Array.isArray(prop.images)) {
        for (const imgUrl of prop.images) {
          try {
            const match = String(imgUrl).match(/home-renting-app\/properties\/[^.]+/);
            if (match) {
              await cloudinary.uploader.destroy(match[0]);
            }
          } catch (cleanupErr) {
            console.warn("Property image cleanup error:", cleanupErr.message);
          }
        }
      }
    }

    // 2. Permanently delete all listings owned by user
    if (userPropertyIds.length > 0) {
      await Property.deleteMany({ _id: { $in: userPropertyIds } });
    }
    await Property.deleteMany({ owner: userId });

    // 3. Remove deleted properties from all users' bookmarks
    if (userPropertyIds.length > 0) {
      try {
        await User.updateMany(
          { bookmarks: { $in: userPropertyIds } },
          { $pull: { bookmarks: { $in: userPropertyIds } } }
        );
      } catch (bookmarkErr) {
        console.warn("Bookmark cleanup error:", bookmarkErr.message);
      }
    }

    // 4. Clean up reviews (written by user, on user, or on user's properties)
    try {
      const Review = require("../models/Review");
      await Review.deleteMany({
        $or: [
          { reviewer: userId },
          { targetUser: userId },
          ...(userPropertyIds.length > 0 ? [{ property: { $in: userPropertyIds } }] : []),
        ],
      });
    } catch (reviewErr) {
      console.warn("Review cleanup error:", reviewErr.message);
    }

    // 5. Clean up conversations and messages involving this user
    try {
      const Conversation = require("../models/Conversation");
      const Message = require("../models/Message");
      const userConvs = await Conversation.find({ participants: userId });
      const convIds = userConvs.map((c) => c._id);
      if (convIds.length > 0) {
        await Message.deleteMany({ conversation: { $in: convIds } });
        await Conversation.deleteMany({ _id: { $in: convIds } });
      }
    } catch (chatErr) {
      console.warn("Chat cleanup error:", chatErr.message);
    }

    // 6. Clean up reports involving this user or properties
    try {
      const Report = require("../models/Report");
      await Report.deleteMany({
        $or: [
          { reporter: userId },
          { reportedUser: userId },
          ...(userPropertyIds.length > 0 ? [{ property: { $in: userPropertyIds } }] : []),
        ],
      });
    } catch (reportErr) {
      console.warn("Report cleanup error:", reportErr.message);
    }

    // 7. Clean up notifications for this user
    try {
      const Notification = require("../models/Notification");
      await Notification.deleteMany({ recipient: userId });
    } catch (notifErr) {
      console.warn("Notification cleanup error:", notifErr.message);
    }

    // 8. Clean up user's avatar from Cloudinary if stored there
    if (user.avatar) {
      try {
        const match = String(user.avatar).match(/home-renting-app\/avatars\/[^.]+/);
        if (match) {
          await cloudinary.uploader.destroy(match[0]);
        }
      } catch (cleanupErr) {
        console.warn("User avatar cleanup error:", cleanupErr.message);
      }
    }

    // 9. Delete OTP records for this email
    try {
      const Otp = require("../models/Otp");
      await Otp.deleteMany({ email: userEmail });
    } catch (_) {}

    // 10. Permanently remove the user record
    await User.findByIdAndDelete(userId);

    // 11. Send farewell email in background
    if (userEmail) {
      sendFarewellEmail(userEmail, userName).catch((err) =>
        console.error("Failed to send farewell email:", err.message || err)
      );
    }

    res.json({ message: "User account and associated data have been permanently deleted" });
  } catch (error) {
    console.error("Error deleting user account:", error);
    res.status(500).json({ message: "Failed to delete account. Please try again." });
  }
};

// @desc    Get public profile of a user/landlord and their listings
// @route   GET /api/users/:id/public
// @access  Public
const getPublicUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select(
      "name email phone avatar bio role location isIdentityVerified createdAt"
    );
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const properties = await Property.find({ owner: user._id })
      .sort({ createdAt: -1 })
      .populate("owner", "name email phone avatar isIdentityVerified");

    // Automatically ensure anyone who listed any property is a landlord
    if (properties.length > 0 && !user.role?.includes("landlord")) {
      user.role = user.role ? [...user.role, "landlord"] : ["landlord"];
      User.findByIdAndUpdate(user._id, { $addToSet: { role: "landlord" } }).catch(() => {});
    }

    res.json({
      user,
      properties,
    });
  } catch (error) {
    console.error("Get public profile error:", error);
    res.status(500).json({ message: "Failed to load public profile. Please try again." });
  }
};

// @desc    Upload ID document for landlord verification
// @route   POST /api/users/verification
// @access  Private
const submitIdentityVerification = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No verification document uploaded" });
    }

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "home-renting-app/verifications",
        },
        (error, uploaded) => {
          if (error) {
            reject(error);
            return;
          }
          resolve(uploaded);
        }
      );

      stream.end(req.file.buffer);
    });

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.verification = {
      status: "pending",
      documentUrl: result.secure_url,
      documentType: req.body.documentType || "kebele_id",
      submittedAt: new Date(),
      adminFeedback: "",
    };
    user.isIdentityVerified = false;
    await user.save();

    res.json({
      message: "Identity verification submitted successfully. An administrator will review your document.",
      verification: user.verification,
      isIdentityVerified: false,
    });
  } catch (error) {
    console.error("Submit verification error:", error);
    res.status(500).json({ message: "Failed to submit verification. Please try again." });
  }
};

// @desc    Get current user verification status
// @desc    Change user password
// @route   PUT /api/users/password
// @access  Private
const changeUserPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Current password and new password are required." });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters long." });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Incorrect current password." });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.json({ message: "Password updated successfully." });
  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({ message: "Failed to update password. Please try again." });
  }
};

// @route   GET /api/users/verification/status
// @access  Private
const getVerificationStatus = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("verification isIdentityVerified");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({
      verification: user.verification || { status: "unverified" },
      isIdentityVerified: user.isIdentityVerified || false,
    });
  } catch (error) {
    console.error("Get verification status error:", error);
    res.status(500).json({ message: "Failed to retrieve status. Please try again." });
  }
};

module.exports = {
  updateUserProfile,
  uploadUserAvatar,
  getUserBookmarks,
  getUserBookmarkIds,
  toggleBookmark,
  removeBookmark,
  deleteUserAccount,
  getPublicUserProfile,
  submitIdentityVerification,
  getVerificationStatus,
  changeUserPassword,
};

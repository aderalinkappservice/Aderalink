const User = require("../models/User");
const cloudinary = require("../config/cloudinary");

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

    const { name, email, phone, avatar } = req.body || {};

    if (email && email !== user.email) {
      const normalizedEmail = String(email).toLowerCase().trim();
      const existing = await User.findOne({ email: normalizedEmail });
      if (existing && existing._id.toString() !== user._id.toString()) {
        return res.status(400).json({ message: "Email already in use" });
      }
      user.email = normalizedEmail;
    }

    if (name !== undefined) user.name = String(name).trim();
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

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      phone: updatedUser.phone,
      avatar: updatedUser.avatar,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to update user", error: error.message });
  }
};

module.exports = { updateUserProfile, uploadUserAvatar };

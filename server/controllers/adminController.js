const User = require("../models/User");
const Property = require("../models/Property");
const Report = require("../models/Report");
const Admin = require("../models/Admin");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// @desc    Get top-level dashboard metrics
// @route   GET /api/admin/metrics
// @access  Private/Admin
const getDashboardMetrics = async (req, res) => {
  try {
    const [
      totalUsers,
      activeUsers,
      suspendedUsers,
      totalProperties,
      availableProperties,
      totalReports,
      pendingReports,
      pendingVerifications,
      recentUsers,
      recentProperties,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isActive: { $ne: false } }),
      User.countDocuments({ isActive: false }),
      Property.countDocuments(),
      Property.countDocuments({ isAvailable: true }),
      Report.countDocuments(),
      Report.countDocuments({ status: "pending" }),
      User.countDocuments({ "verification.status": "pending" }),
      User.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select("name email role phone avatar isActive createdAt lastLogin"),
      Property.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("owner", "name email phone"),
    ]);

    // Calculate unique landlords count
    const landlordsCount = await Property.distinct("owner").then(
      (owners) => owners.length
    );

    res.json({
      users: {
        total: totalUsers,
        active: activeUsers,
        suspended: suspendedUsers,
        landlords: landlordsCount,
      },
      properties: {
        total: totalProperties,
        available: availableProperties,
        unavailable: totalProperties - availableProperties,
      },
      reports: {
        total: totalReports,
        pending: pendingReports,
      },
      verifications: {
        pending: pendingVerifications,
      },
      recentUsers,
      recentProperties,
    });
  } catch (error) {
    console.error("Error in getDashboardMetrics:", error);
    res.status(500).json({ message: "Failed to retrieve metrics", error: error.message });
  }
};

// @desc    Get all users with search, role filters, and listing counts
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = async (req, res) => {
  try {
    const { q, role, status } = req.query || {};

    const filter = {};

    if (q) {
      const searchRegex = new RegExp(q.trim(), "i");
      filter.$or = [
        { name: searchRegex },
        { email: searchRegex },
        { phone: searchRegex },
      ];
    }

    if (role && role !== "all") {
      filter.role = role;
    }

    if (status === "active") {
      filter.isActive = { $ne: false };
    } else if (status === "suspended") {
      filter.isActive = false;
    }

    const users = await User.find(filter)
      .sort({ createdAt: -1 })
      .select("-password");

    // Fetch listing counts grouped by owner
    const listingCounts = await Property.aggregate([
      { $group: { _id: "$owner", count: { $sum: 1 } } },
    ]);
    const listingCountMap = new Map();
    listingCounts.forEach((item) => {
      if (item._id) {
        listingCountMap.set(item._id.toString(), item.count);
      }
    });

    const enrichedUsers = users.map((u) => {
      const obj = u.toObject();
      obj.listingsCount = listingCountMap.get(u._id.toString()) || 0;
      return obj;
    });

    res.json(enrichedUsers);
  } catch (error) {
    console.error("Error in getAllUsers:", error);
    res.status(500).json({ message: "Failed to retrieve users", error: error.message });
  }
};

// @desc    Update user status (suspend / reactivate)
// @route   PATCH /api/admin/users/:id/status
// @access  Private/Admin
const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({ message: "isActive boolean is required" });
    }

    // Guard: Prevent admin from deactivating themselves
    if (String(req.user._id) === String(id) && !isActive) {
      return res.status(400).json({ message: "You cannot suspend your own admin account" });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.isActive = isActive;
    await user.save();

    res.json({
      message: `User ${user.email} is now ${isActive ? "active" : "suspended"}`,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        isActive: user.isActive,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Error in updateUserStatus:", error);
    res.status(500).json({ message: "Failed to update status", error: error.message });
  }
};

// @desc    Update user roles (grant / revoke admin or landlord)
// @route   PATCH /api/admin/users/:id/role
// @access  Private/Admin
const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!Array.isArray(role) || role.length === 0) {
      return res.status(400).json({ message: "Valid role array is required" });
    }

    // Validate role values
    const validRoles = ["tenant", "landlord"];
    const sanitizedRole = role.filter((r) => validRoles.includes(r));
    if (sanitizedRole.length === 0) {
      return res.status(400).json({ message: "At least one valid user role (tenant, landlord) is required" });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.role = sanitizedRole;
    await user.save();

    res.json({
      message: `User roles updated for ${user.email}`,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Error in updateUserRole:", error);
    res.status(500).json({ message: "Failed to update user role", error: error.message });
  }
};

// @desc    Get all properties for moderation
// @route   GET /api/admin/properties
// @access  Private/Admin
const getAllPropertiesAdmin = async (req, res) => {
  try {
    const { q, availability } = req.query || {};

    const filter = {};
    if (q) {
      const regex = new RegExp(q.trim(), "i");
      filter.$or = [{ title: regex }, { location: regex }, { description: regex }];
    }

    if (availability === "available") {
      filter.isAvailable = true;
    } else if (availability === "unavailable") {
      filter.isAvailable = false;
    }

    const properties = await Property.find(filter)
      .sort({ createdAt: -1 })
      .populate("owner", "name email phone avatar isActive");

    const validProperties = properties.filter((p) => p && p.owner);
    const orphanedIds = properties.filter((p) => !p.owner).map((p) => p._id);
    if (orphanedIds.length > 0) {
      Property.deleteMany({ _id: { $in: orphanedIds } }).catch((err) =>
        console.error("Admin purged orphaned properties:", err)
      );
    }

    res.json(validProperties);
  } catch (error) {
    console.error("Error in getAllPropertiesAdmin:", error);
    res.status(500).json({ message: "Failed to retrieve properties", error: error.message });
  }
};

// @desc    Delete any property (for moderation / scam takedown)
// @route   DELETE /api/admin/properties/:id
// @access  Private/Admin
const deletePropertyAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const property = await Property.findById(id);
    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }

    await Property.findByIdAndDelete(id);

    // Also remove from all users' bookmarks
    await User.updateMany(
      { bookmarks: id },
      { $pull: { bookmarks: id } }
    );

    res.json({ message: "Property listing removed by admin" });
  } catch (error) {
    console.error("Error in deletePropertyAdmin:", error);
    res.status(500).json({ message: "Failed to delete property", error: error.message });
  }
};

// @desc    Toggle property availability
// @route   PATCH /api/admin/properties/:id/availability
// @access  Private/Admin
const togglePropertyAvailabilityAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const property = await Property.findById(id);
    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }

    property.isAvailable = !property.isAvailable;
    await property.save();

    res.json({
      message: `Property marked as ${property.isAvailable ? "available" : "unavailable"}`,
      property,
    });
  } catch (error) {
    console.error("Error in togglePropertyAvailabilityAdmin:", error);
    res.status(500).json({ message: "Failed to toggle availability", error: error.message });
  }
};

// @desc    Get all scam reports
// @route   GET /api/admin/reports
// @access  Private/Admin
const getAllReports = async (req, res) => {
  try {
    const { status } = req.query || {};
    const filter = {};
    if (status && status !== "all") {
      filter.status = status;
    }

    const reports = await Report.find(filter)
      .sort({ createdAt: -1 })
      .populate("reporter", "name email phone")
      .populate({
        path: "property",
        select: "title location price images owner isAvailable",
        populate: {
          path: "owner",
          select: "name email phone isActive",
        },
      });

    res.json(reports);
  } catch (error) {
    console.error("Error in getAllReports:", error);
    res.status(500).json({ message: "Failed to retrieve reports", error: error.message });
  }
};

// @desc    Update report status or admin notes
// @route   PATCH /api/admin/reports/:id
// @access  Private/Admin
const updateReportStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNotes } = req.body;

    const report = await Report.findById(id);
    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }

    if (status) report.status = status;
    if (adminNotes !== undefined) report.adminNotes = adminNotes;

    await report.save();

    res.json({
      message: "Report updated successfully",
      report,
    });
  } catch (error) {
    console.error("Error in updateReportStatus:", error);
    res.status(500).json({ message: "Failed to update report", error: error.message });
  }
};

// @desc    Change admin password
// @route   PUT /api/admin/change-password
// @desc    Admin login (authenticates strictly against Admin collection)
// @route   POST /api/admin/login
// @access  Public
const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ message: "Please provide admin email and password" });
    }

    const normalizedEmail = String(email).toLowerCase().trim();

    // Query exclusively from the Admin collection!
    const admin = await Admin.findOne({ email: normalizedEmail });

    if (!admin) {
      return res.status(401).json({ message: "Invalid administrator credentials" });
    }

    if (admin.isActive === false) {
      return res.status(403).json({ message: "Administrator account has been deactivated" });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid administrator credentials" });
    }

    admin.lastLogin = new Date();
    await admin.save();

    const token = jwt.sign(
      { id: admin._id, type: "admin" },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      _id: admin._id,
      name: admin.name,
      email: admin.email,
      role: "admin",
      token,
    });
  } catch (error) {
    console.error("Error in adminLogin:", error);
    res.status(500).json({ message: "Admin authentication failed", error: error.message });
  }
};

// @desc    Get logged in admin profile
// @route   GET /api/admin/me
// @access  Private/Admin
const getAdminProfile = async (req, res) => {
  res.json({
    _id: req.admin._id,
    name: req.admin.name,
    email: req.admin.email,
    role: "admin",
  });
};

// @desc    Change admin password in Admin collection
// @route   PUT /api/admin/change-password
// @access  Private/Admin
const changeAdminPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: "Please provide current password and new password",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        message: "New password must be at least 6 characters long",
      });
    }

    const admin = await Admin.findById(req.admin._id);
    if (!admin) {
      return res.status(404).json({ message: "Administrator account not found" });
    }

    const isMatch = await bcrypt.compare(currentPassword, admin.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }

    const salt = await bcrypt.genSalt(10);
    admin.password = await bcrypt.hash(newPassword, salt);
    await admin.save();

    res.json({ message: "Admin password successfully updated" });
  } catch (error) {
    console.error("Error in changeAdminPassword:", error);
    res.status(500).json({ message: "Failed to update password", error: error.message });
  }
};

// @desc    Get all landlord identity verification requests
// @route   GET /api/admin/verifications
// @access  Private/Admin
const getVerificationRequests = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = { "verification.documentUrl": { $exists: true, $ne: null } };
    if (status && status !== "all") {
      filter["verification.status"] = status;
    }

    const users = await User.find(filter)
      .sort({ "verification.submittedAt": -1 })
      .select("name email phone avatar role isIdentityVerified verification createdAt");

    res.json(users);
  } catch (error) {
    console.error("Error in getVerificationRequests:", error);
    res.status(500).json({ message: "Failed to load verifications", error: error.message });
  }
};

// @desc    Review and approve/reject verification request
// @route   PATCH /api/admin/verifications/:userId
// @access  Private/Admin
const reviewVerificationRequest = async (req, res) => {
  try {
    const { status, adminFeedback } = req.body;
    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Status must be either 'approved' or 'rejected'" });
    }

    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.verification = {
      ...(user.verification ? user.verification.toObject() : {}),
      status,
      adminFeedback: adminFeedback || "",
      reviewedAt: new Date(),
    };

    if (status === "approved") {
      user.isIdentityVerified = true;
      if (!user.role.includes("landlord")) {
        user.role.push("landlord");
      }
    } else {
      user.isIdentityVerified = false;
    }

    await user.save();

    res.json({
      message: `Verification ${status} successfully`,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        isIdentityVerified: user.isIdentityVerified,
        verification: user.verification,
      },
    });
  } catch (error) {
    console.error("Error in reviewVerificationRequest:", error);
    res.status(500).json({ message: "Failed to update verification", error: error.message });
  }
};

module.exports = {
  adminLogin,
  getAdminProfile,
  getDashboardMetrics,
  getAllUsers,
  updateUserStatus,
  updateUserRole,
  getAllPropertiesAdmin,
  deletePropertyAdmin,
  togglePropertyAvailabilityAdmin,
  getAllReports,
  updateReportStatus,
  changeAdminPassword,
  getVerificationRequests,
  reviewVerificationRequest,
};


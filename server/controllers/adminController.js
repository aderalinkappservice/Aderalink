const User = require("../models/User");
const Property = require("../models/Property");
const Report = require("../models/Report");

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
    const validRoles = ["tenant", "landlord", "admin"];
    const sanitizedRole = role.filter((r) => validRoles.includes(r));
    if (sanitizedRole.length === 0) {
      return res.status(400).json({ message: "At least one valid role is required" });
    }

    // Guard: Do not allow the last admin or oneself to remove their own admin role
    if (
      String(req.user._id) === String(id) &&
      !sanitizedRole.includes("admin")
    ) {
      return res.status(400).json({ message: "You cannot revoke your own admin role" });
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

    res.json(properties);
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

    const adminUser = await User.findById(req.user._id);
    if (!adminUser) {
      return res.status(404).json({ message: "Admin user not found" });
    }

    const bcrypt = require("bcryptjs");
    const isMatch = await bcrypt.compare(currentPassword, adminUser.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }

    const salt = await bcrypt.genSalt(10);
    adminUser.password = await bcrypt.hash(newPassword, salt);
    await adminUser.save();

    res.json({ message: "Admin password successfully updated" });
  } catch (error) {
    console.error("Error in changeAdminPassword:", error);
    res.status(500).json({ message: "Failed to update password", error: error.message });
  }
};

module.exports = {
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
};


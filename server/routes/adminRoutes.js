const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");
const {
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
} = require("../controllers/adminController");

// All admin routes require authentication and admin role
router.use(protect, adminOnly);

// Admin account password change
router.put("/change-password", changeAdminPassword);

// Metrics
router.get("/metrics", getDashboardMetrics);

// Users activity and management
router.get("/users", getAllUsers);
router.patch("/users/:id/status", updateUserStatus);
router.patch("/users/:id/role", updateUserRole);

// Properties moderation
router.get("/properties", getAllPropertiesAdmin);
router.delete("/properties/:id", deletePropertyAdmin);
router.patch("/properties/:id/availability", togglePropertyAvailabilityAdmin);

// Reports moderation
router.get("/reports", getAllReports);
router.patch("/reports/:id", updateReportStatus);

module.exports = router;


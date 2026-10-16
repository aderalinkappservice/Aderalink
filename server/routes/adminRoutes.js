const express = require("express");
const router = express.Router();
const { protectAdmin } = require("../middleware/adminMiddleware");
const {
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
} = require("../controllers/adminController");

// Public admin authentication endpoint
router.post("/login", adminLogin);

// All subsequent admin routes require valid administrator token
router.use(protectAdmin);

// Admin profile & password change
router.get("/me", getAdminProfile);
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

// Landlord ID verification reviews
router.get("/verifications", getVerificationRequests);
router.patch("/verifications/:userId", reviewVerificationRequest);

module.exports = router;

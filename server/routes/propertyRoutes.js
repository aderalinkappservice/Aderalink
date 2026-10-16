const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  createProperty,
  uploadPropertyImage,
  uploadPropertyImages,
  getProperties, getMyProperties, getPropertyById, updateProperty,
  deleteProperty, searchProperties
} = require("../controllers/propertyController");
const { upload } = require("../middleware/uploadMiddleware");

// Add a new property (protected)
router.post("/", protect, createProperty);

// Upload property image (protected, single)
router.post("/upload", protect, upload.single("image"), uploadPropertyImage);

// Upload multiple property images (protected, max 5)
router.post("/upload-multiple", protect, upload.array("images", 5), uploadPropertyImages);

// Get all properties
router.get("/", getProperties);

// Get logged-in user's properties
router.get("/my", protect, getMyProperties);

// Search properties
router.get("/search", searchProperties);

// Get property by id
router.get("/:id", getPropertyById);

// Update property
router.put("/:id", protect, updateProperty);

// Delete property
router.delete("/:id", protect, deleteProperty);

module.exports = router;

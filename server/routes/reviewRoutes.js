const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  createOrUpdateReview,
  getPropertyReviews,
  getUserReviews,
  deleteReview,
} = require("../controllers/reviewController");

// Add or edit a review
router.post("/", protect, createOrUpdateReview);

// Get property reviews
router.get("/property/:propertyId", getPropertyReviews);

// Get user / landlord reviews
router.get("/user/:userId", getUserReviews);

// Delete review
router.delete("/:id", protect, deleteReview);

module.exports = router;


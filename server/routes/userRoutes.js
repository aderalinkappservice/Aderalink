const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { upload } = require("../middleware/uploadMiddleware");
const {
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
} = require("../controllers/userController");

// Public profile route
router.get("/:id/public", getPublicUserProfile);

// User authenticated routes
router.get("/me", protect, (req, res) => {
  res.json(req.user);
});

router.put("/me", protect, updateUserProfile);
router.put("/password", protect, changeUserPassword);
router.delete("/profile", protect, deleteUserAccount);
router.post("/avatar", protect, upload.single("avatar"), uploadUserAvatar);

// Verification routes
router.post(
  "/verification",
  protect,
  upload.single("document"),
  submitIdentityVerification
);
router.get("/verification/status", protect, getVerificationStatus);

// Bookmark routes
router.get("/bookmarks", protect, getUserBookmarks);
router.get("/bookmarks/ids", protect, getUserBookmarkIds);
router.post("/bookmarks/:id", protect, toggleBookmark);
router.delete("/bookmarks/:id", protect, removeBookmark);

module.exports = router;

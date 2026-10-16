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
} = require("../controllers/userController");

// User routes
router.get("/me", protect, (req, res) => {
  res.json(req.user);
});

router.put("/me", protect, updateUserProfile);
router.delete("/profile", protect, deleteUserAccount);
router.post("/avatar", protect, upload.single("avatar"), uploadUserAvatar);

// Bookmark routes
router.get("/bookmarks", protect, getUserBookmarks);
router.get("/bookmarks/ids", protect, getUserBookmarkIds);
router.post("/bookmarks/:id", protect, toggleBookmark);
router.delete("/bookmarks/:id", protect, removeBookmark);

module.exports = router;

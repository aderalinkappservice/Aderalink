const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { upload } = require("../middleware/uploadMiddleware");
const { updateUserProfile, uploadUserAvatar } = require("../controllers/userController");

// User routes
router.get("/me", protect, (req, res) => {
  res.json(req.user);
});

router.put("/me", protect, updateUserProfile);
router.post("/avatar", protect, upload.single("avatar"), uploadUserAvatar);

module.exports = router;

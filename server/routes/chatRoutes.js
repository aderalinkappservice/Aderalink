const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  getOrCreateConversation,
  getConversations,
  getMessages,
  sendMessage,
  getUnreadChatCount,
  editMessage,
  deleteMessage,
  clearChatHistory,
  deleteConversation,
  reportUser,
} = require("../controllers/chatController");

router.post("/conversations", protect, getOrCreateConversation);
router.get("/conversations", protect, getConversations);
router.delete("/conversations/:id", protect, deleteConversation);
router.post("/conversations/:id/clear", protect, clearChatHistory);
router.get("/conversations/:id/messages", protect, getMessages);
router.post("/conversations/:id/messages", protect, sendMessage);
router.patch("/messages/:id", protect, editMessage);
router.delete("/messages/:id", protect, deleteMessage);
router.get("/unread-count", protect, getUnreadChatCount);
router.post("/report-user", protect, reportUser);

module.exports = router;


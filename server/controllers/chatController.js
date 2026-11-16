const mongoose = require("mongoose");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");
const Notification = require("../models/Notification");
const User = require("../models/User");
const Property = require("../models/Property");
const Report = require("../models/Report");

const sanitizeString = (str) =>
  typeof str === "string" ? str.replace(/[<>]/g, "").trim() : str;

// @desc    Get or create a 1-on-1 conversation
// @route   POST /api/chat/conversations
// @access  Private
const getOrCreateConversation = async (req, res) => {
  try {
    const { targetUserId, propertyId } = req.body;
    const currentUserId = req.user._id;

    if (!targetUserId) {
      return res.status(400).json({ message: "Target user ID is required" });
    }

    if (String(targetUserId) === String(currentUserId)) {
      return res.status(400).json({ message: "You cannot start a conversation with yourself" });
    }

    const targetUser = await User.findById(targetUserId);
    if (!targetUser) {
      return res.status(404).json({ message: "Target user not found" });
    }

    const currentId = new mongoose.Types.ObjectId(currentUserId);
    const targetId = new mongoose.Types.ObjectId(targetUserId);

    // Look for ANY existing 1-on-1 conversation between these two users
    let conversation = await Conversation.findOne({
      participants: { $all: [currentId, targetId], $size: 2 },
    })
      .populate("participants", "name avatar isIdentityVerified role phone")
      .populate("property", "title price images location isAvailable");

    if (conversation) {
      // If a propertyId was passed and the conversation doesn't have it or needs updating
      if (propertyId && (!conversation.property || conversation.property._id.toString() !== propertyId.toString())) {
        conversation.property = propertyId;
        await conversation.save();
        conversation = await Conversation.findById(conversation._id)
          .populate("participants", "name avatar isIdentityVerified role phone")
          .populate("property", "title price images location isAvailable");
      }
      return res.json(conversation);
    }

    try {
      conversation = await Conversation.create({
        participants: [currentId, targetId],
        property: propertyId || undefined,
        lastMessage: {
          text: "",
          sender: currentId,
          createdAt: new Date(),
        },
        unreadCounts: {
          [currentUserId.toString()]: 0,
          [targetUserId.toString()]: 0,
        },
      });

      conversation = await Conversation.findById(conversation._id)
        .populate("participants", "name avatar isIdentityVerified role phone")
        .populate("property", "title price images location isAvailable");

      return res.json(conversation);
    } catch (createErr) {
      // Fallback in case of concurrent creation race condition
      const existing = await Conversation.findOne({
        participants: { $all: [currentId, targetId], $size: 2 },
      })
        .populate("participants", "name avatar isIdentityVerified role phone")
        .populate("property", "title price images location isAvailable");

      if (existing) {
        return res.json(existing);
      }
      throw createErr;
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's conversations
// @route   GET /api/chat/conversations
// @access  Private
const getConversations = async (req, res) => {
  try {
    const currentUserId = req.user._id;

    const conversations = await Conversation.find({
      participants: currentUserId,
    })
      .sort({ updatedAt: -1 })
      .populate("participants", "name avatar isIdentityVerified role phone")
      .populate("property", "title price images location isAvailable");

    // Deduplicate by the other participant so each account only appears once
    const seenUsers = new Set();
    const uniqueConversations = [];

    for (const conv of conversations) {
      const otherParticipant = conv.participants?.find(
        (p) => p._id.toString() !== currentUserId.toString()
      );
      if (!otherParticipant) continue;
      const otherId = otherParticipant._id.toString();

      if (!seenUsers.has(otherId)) {
        seenUsers.add(otherId);
        uniqueConversations.push(conv);
      }
    }

    // Automatically elevate any participant who has listed properties to landlord
    for (const conv of uniqueConversations) {
      for (const p of conv.participants || []) {
        if (!p.role?.includes("landlord")) {
          const isPropertyOwner =
            conv.property &&
            conv.property.owner &&
            conv.property.owner.toString() === p._id.toString();
          if (isPropertyOwner) {
            p.role = p.role ? [...p.role, "landlord"] : ["landlord"];
            User.findByIdAndUpdate(p._id, { $addToSet: { role: "landlord" } }).catch(() => {});
          } else {
            const hasListings = await Property.exists({ owner: p._id });
            if (hasListings) {
              p.role = p.role ? [...p.role, "landlord"] : ["landlord"];
              User.findByIdAndUpdate(p._id, { $addToSet: { role: "landlord" } }).catch(() => {});
            }
          }
        }
      }
    }

    res.json(uniqueConversations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get messages for a conversation & mark as read
// @route   GET /api/chat/conversations/:id/messages
// @access  Private
const getMessages = async (req, res) => {
  try {
    const { id } = req.params;
    const currentUserId = req.user._id;

    const conversation = await Conversation.findById(id);
    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" });
    }

    const isParticipant = conversation.participants.some(
      (p) => p.toString() === currentUserId.toString()
    );
    if (!isParticipant) {
      return res.status(403).json({ message: "Not authorized to access this conversation" });
    }

    // Mark unread messages as read by current user
    await Message.updateMany(
      {
        conversation: id,
        sender: { $ne: currentUserId },
        readBy: { $ne: currentUserId },
      },
      {
        $addToSet: { readBy: currentUserId },
      }
    );

    // Reset unread count for current user
    if (conversation.unreadCounts) {
      conversation.unreadCounts.set(currentUserId.toString(), 0);
      await conversation.save();
    }

    // Automatically mark all unread new_message notifications for this conversation as read
    await Notification.updateMany(
      {
        recipient: currentUserId,
        type: "new_message",
        $or: [
          { link: `/messages?conversationId=${id}` },
          { link: { $regex: id } },
        ],
        isRead: false,
      },
      {
        $set: { isRead: true },
      }
    );

    const messages = await Message.find({ conversation: id })
      .sort({ createdAt: 1 })
      .populate("sender", "name avatar isIdentityVerified");

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Send a message in a conversation
// @route   POST /api/chat/conversations/:id/messages
// @access  Private
const sendMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const { text } = req.body;
    const currentUserId = req.user._id;

    const sanitizedText = sanitizeString(text);
    if (!sanitizedText) {
      return res.status(400).json({ message: "Message text cannot be empty" });
    }

    const conversation = await Conversation.findById(id);
    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" });
    }

    const isParticipant = conversation.participants.some(
      (p) => p.toString() === currentUserId.toString()
    );
    if (!isParticipant) {
      return res.status(403).json({ message: "Not authorized to send messages in this conversation" });
    }

    // Create message
    const message = await Message.create({
      conversation: id,
      sender: currentUserId,
      text: sanitizedText,
      readBy: [currentUserId],
    });

    // Determine recipient
    const recipientId = conversation.participants.find(
      (p) => p.toString() !== currentUserId.toString()
    );

    // Update conversation metadata
    conversation.lastMessage = {
      text: sanitizedText,
      sender: currentUserId,
      createdAt: new Date(),
    };

    if (conversation.unreadCounts && recipientId) {
      const prevCount = conversation.unreadCounts.get(recipientId.toString()) || 0;
      conversation.unreadCounts.set(recipientId.toString(), prevCount + 1);
    }

    await conversation.save();

    // Create Notification for recipient
    if (recipientId) {
      await Notification.create({
        recipient: recipientId,
        sender: currentUserId,
        type: "new_message",
        title: req.user.name || "New Message",
        message: sanitizedText.length > 80 ? `${sanitizedText.slice(0, 80)}...` : sanitizedText,
        link: `/messages?conversationId=${id}`,
      });
    }

    const populatedMessage = await Message.findById(message._id).populate(
      "sender",
      "name avatar isIdentityVerified"
    );

    res.status(201).json(populatedMessage);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get total unread messages count for logged-in user
// @route   GET /api/chat/unread-count
// @access  Private
const getUnreadChatCount = async (req, res) => {
  try {
    const currentUserId = req.user._id;
    const conversations = await Conversation.find({
      participants: currentUserId,
    });

    let totalUnread = 0;
    conversations.forEach((conv) => {
      if (conv.unreadCounts) {
        let count = 0;
        if (typeof conv.unreadCounts.get === "function") {
          count = conv.unreadCounts.get(currentUserId.toString());
        } else if (typeof conv.unreadCounts === "object") {
          count = conv.unreadCounts[currentUserId.toString()];
        }
        totalUnread += Number(count) || 0;
      }
    });

    res.json({ unreadCount: Math.max(0, totalUnread) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Edit a message
// @route   PATCH /api/chat/messages/:id
// @access  Private
const editMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const { text } = req.body;
    const currentUserId = req.user._id;

    const sanitizedText = sanitizeString(text);
    if (!sanitizedText) {
      return res.status(400).json({ message: "Message text cannot be empty" });
    }

    const message = await Message.findById(id);
    if (!message) {
      return res.status(404).json({ message: "Message not found" });
    }

    if (message.sender.toString() !== currentUserId.toString()) {
      return res.status(403).json({ message: "You can only edit your own messages" });
    }

    message.text = sanitizedText;
    message.isEdited = true;
    message.editedAt = new Date();
    await message.save();

    // If this was the last message in the conversation, update conversation.lastMessage.text
    const conversation = await Conversation.findById(message.conversation);
    if (conversation && conversation.lastMessage) {
      const latestMessage = await Message.findOne({ conversation: conversation._id }).sort({ createdAt: -1 });
      if (latestMessage && latestMessage._id.toString() === message._id.toString()) {
        conversation.lastMessage.text = sanitizedText;
        await conversation.save();
      }
    }

    const populatedMessage = await Message.findById(message._id).populate(
      "sender",
      "name avatar isIdentityVerified"
    );

    res.json(populatedMessage);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete an individual message
// @route   DELETE /api/chat/messages/:id
// @access  Private
const deleteMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const currentUserId = req.user._id;

    const message = await Message.findById(id);
    if (!message) {
      return res.status(404).json({ message: "Message not found" });
    }

    if (message.sender.toString() !== currentUserId.toString()) {
      return res.status(403).json({ message: "You can only delete your own messages" });
    }

    const conversationId = message.conversation;
    await message.deleteOne();

    // Update conversation lastMessage
    const latestMessage = await Message.findOne({ conversation: conversationId }).sort({ createdAt: -1 });
    const conversation = await Conversation.findById(conversationId);
    if (conversation) {
      if (latestMessage) {
        conversation.lastMessage = {
          text: latestMessage.text,
          sender: latestMessage.sender,
          createdAt: latestMessage.createdAt,
        };
      } else {
        conversation.lastMessage = {
          text: "",
          sender: currentUserId,
          createdAt: new Date(),
        };
      }
      await conversation.save();
    }

    res.json({ message: "Message deleted successfully", messageId: id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Clear all messages in a conversation
// @route   POST /api/chat/conversations/:id/clear
// @access  Private
const clearChatHistory = async (req, res) => {
  try {
    const { id } = req.params;
    const currentUserId = req.user._id;

    const conversation = await Conversation.findById(id);
    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" });
    }

    const isParticipant = conversation.participants.some(
      (p) => p.toString() === currentUserId.toString()
    );
    if (!isParticipant) {
      return res.status(403).json({ message: "Not authorized to modify this conversation" });
    }

    // Delete all messages belonging to this conversation
    await Message.deleteMany({ conversation: id });

    // Reset last message
    conversation.lastMessage = {
      text: "",
      sender: currentUserId,
      createdAt: new Date(),
    };
    if (conversation.unreadCounts) {
      conversation.participants.forEach((p) => {
        conversation.unreadCounts.set(p.toString(), 0);
      });
    }
    await conversation.save();

    res.json({ message: "Chat history cleared successfully", conversationId: id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete an entire conversation and all its messages
// @route   DELETE /api/chat/conversations/:id
// @access  Private
const deleteConversation = async (req, res) => {
  try {
    const { id } = req.params;
    const currentUserId = req.user._id;

    const conversation = await Conversation.findById(id);
    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" });
    }

    const isParticipant = conversation.participants.some(
      (p) => p.toString() === currentUserId.toString()
    );
    if (!isParticipant) {
      return res.status(403).json({ message: "Not authorized to delete this conversation" });
    }

    // Delete all messages in the conversation
    await Message.deleteMany({ conversation: id });

    // Delete conversation itself
    await conversation.deleteOne();

    res.json({ message: "Conversation deleted successfully", conversationId: id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Report a user account with pickable reasons
// @route   POST /api/chat/report-user
// @access  Private
const reportUser = async (req, res) => {
  try {
    const { reportedUserId, reason, description, conversationId, propertyId } = req.body;
    const currentUserId = req.user._id;

    if (!reportedUserId) {
      return res.status(400).json({ message: "Reported user ID is required" });
    }

    if (String(reportedUserId) === String(currentUserId)) {
      return res.status(400).json({ message: "You cannot report your own account" });
    }

    const targetUser = await User.findById(reportedUserId);
    if (!targetUser) {
      return res.status(404).json({ message: "Reported user not found" });
    }

    const validReasons = [
      "fraud_scam",
      "harassment",
      "offensive_behavior",
      "spam",
      "fake_listing",
      "scam_payment_request",
      "misleading_photos",
      "unreachable_landlord",
      "extortion_or_threat",
      "other",
    ];

    const selectedReason = validReasons.includes(reason) ? reason : "other";

    const report = await Report.create({
      reporter: currentUserId,
      reportedUser: reportedUserId,
      property: propertyId || undefined,
      conversation: conversationId || undefined,
      reason: selectedReason,
      description: sanitizeString(description) || "Report submitted via direct chat.",
      status: "pending",
    });

    res.status(201).json({
      message: "Report submitted successfully. Our team will review this account promptly.",
      reportId: report._id,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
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
};


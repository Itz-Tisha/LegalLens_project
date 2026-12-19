
const express = require("express");

const router = express.Router();

const {
    protect
} = require("../middleware/authMiddleware");

const {
    chatWithDocument,
    getChatHistory,
    clearChatHistory
} = require("../controllers/chatController");

router.post("/:id/chat", protect, chatWithDocument);

router.get("/:id/chat/history", protect, getChatHistory);

router.delete("/:id/chat/history", protect, clearChatHistory);

module.exports = router;

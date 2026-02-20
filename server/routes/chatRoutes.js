const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  getOrCreateConversation,
  getMessages,
  markMessagesAsRead,
} = require("../controllers/chatController");

// ---------------- EXISTING ----------------
router.post("/conversation", authMiddleware, getOrCreateConversation);
router.get("/messages/:conversationId", authMiddleware, getMessages);
router.put("/read", authMiddleware, markMessagesAsRead);

// ---------------- DEMO (TEMP) ----------------
// ⚠️ Sirf basic chat chalane ke liye (baad me remove kar dena)
router.get("/demo-conversation", async (req, res) => {
  try {
    // ⚠️ Yaha tumhe apne DB se ek VALID conversationId dalna hai
    // Steps:
    // 1. MongoDB open karo
    // 2. conversations collection kholo
    // 3. Kisi ek document ka _id copy karo
    // 4. Yaha paste karo

    const conversationId = "6993d714b58a3932f0935abe";

    if (!conversationId || conversationId === "6993d714b58a3932f0935abe") {
      return res.status(400).json({
        message:
          "Please set a valid conversationId in /api/chat/demo-conversation route",
      });
    }

    res.json({ conversationId });
  } catch (err) {
    console.error("Demo conversation error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
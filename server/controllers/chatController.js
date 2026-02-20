const Conversation = require("../models/Conversation");
const Message = require("../models/Message");
const Order = require("../models/Order");

// Create or Get Conversation (based on Order)
exports.getOrCreateConversation = async (req, res) => {
  try {
    const { orderId } = req.body;

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (
      order.client.toString() !== req.user.id &&
      order.freelancer.toString() !== req.user.id
    ) {
      return res.status(403).json({ message: "Not authorized" });
    }

    let conversation = await Conversation.findOne({ order: orderId });

    if (!conversation) {
      conversation = await Conversation.create({
        order: order._id,
        client: order.client,
        freelancer: order.freelancer,
      });
    }

    res.json(conversation);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ Get Messages of a Conversation (ONLY members)
exports.getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;

    const convo = await Conversation.findById(conversationId).select("client freelancer");
    if (!convo) return res.status(404).json({ message: "Conversation not found" });

    const me = String(req.user.id);
    const isMember = String(convo.client) === me || String(convo.freelancer) === me;
    if (!isMember) return res.status(403).json({ message: "Not authorized" });

    const messages = await Message.find({ conversation: conversationId })
      .populate("sender", "username role")
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ Mark messages as read (ONLY members)
exports.markMessagesAsRead = async (req, res) => {
  try {
    const { conversationId } = req.body;

    const convo = await Conversation.findById(conversationId).select("client freelancer");
    if (!convo) return res.status(404).json({ message: "Conversation not found" });

    const me = String(req.user.id);
    const isMember = String(convo.client) === me || String(convo.freelancer) === me;
    if (!isMember) return res.status(403).json({ message: "Not authorized" });

    const messages = await Message.updateMany(
      {
        conversation: conversationId,
        sender: { $ne: req.user.id },
        isRead: false,
      },
      {
        $set: {
          isRead: true,
          readAt: new Date(),
        },
      }
    );

    res.json({
      message: "Messages marked as read",
      updatedCount: messages.modifiedCount,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
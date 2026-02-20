const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

dotenv.config();

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const gigRoutes = require("./routes/gigRoutes");
const orderRoutes = require("./routes/orderRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const chatRoutes = require("./routes/chatRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

const Message = require("./models/Message");
const Notification = require("./models/Notification");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/gigs", gigRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/notifications", notificationRoutes);

app.get("/", (req, res) => {
  res.send("API is running...");
});

const PORT = process.env.PORT || 5000;

// ✅ Start everything only after DB connects
async function startServer() {
  try {
    await connectDB();

    const server = http.createServer(app);

    const io = new Server(server, {
      cors: { origin: "*", methods: ["GET", "POST"] },
    });

    io.on("connection", (socket) => {
      console.log("⚡ User connected:", socket.id);

      socket.on("joinRoom", (roomId) => {
        socket.join(roomId);
        console.log(`User joined room: ${roomId}`);
      });

      socket.on("sendMessage", async (data) => {
        try {
          const newMessage = await Message.create({
            conversation: data.conversationId,
            sender: data.senderId,
            text: data.text,
          });

          // 🔔 Notify receiver
          if (data.receiverId) {
            await Notification.create({
              user: data.receiverId,
              type: "message",
              message: "You received a new message.",
              link: data.conversationId,
            });
          }

          io.to(data.roomId).emit("receiveMessage", newMessage);
        } catch (error) {
          console.error("Message save error:", error.message);
        }
      });

      socket.on("markAsRead", async (data) => {
        try {
          await Message.updateMany(
            {
              conversation: data.conversationId,
              sender: { $ne: data.userId },
              isRead: false,
            },
            {
              $set: {
                isRead: true,
                readAt: new Date(),
              },
            }
          );

          io.to(data.roomId).emit("messagesRead", {
            conversationId: data.conversationId,
          });
        } catch (error) {
          console.error("Read receipt error:", error.message);
        }
      });

      socket.on("disconnect", () => {
        console.log("❌ User disconnected:", socket.id);
      });
    });

    server.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error("❌ Server failed to start:", err.message);
    process.exit(1);
  }
}

startServer();

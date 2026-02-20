const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
  createOrder,
  getMyOrders,
  updateOrderStatus,
  simulatePayment,
} = require("../controllers/orderController");

// 🛒 Client OR Freelancer places order ✅
router.post(
  "/",
  authMiddleware,
  roleMiddleware(["client", "freelancer"]),
  createOrder
);

// 📋 Get my orders (client or freelancer)
router.get("/", authMiddleware, getMyOrders);

// 💳 Simulate Payment (buyer only ✅)
// ⚠ IMPORTANT: This must be ABOVE "/:id" route
router.put(
  "/pay/:id",
  authMiddleware,
  roleMiddleware(["client", "freelancer"]),
  simulatePayment
);

// 🔄 Update order status (freelancer only)
router.put(
  "/:id",
  authMiddleware,
  roleMiddleware(["freelancer"]),
  updateOrderStatus
);

module.exports = router;
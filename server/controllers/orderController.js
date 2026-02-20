const Order = require("../models/Order");
const Gig = require("../models/Gig");
const Notification = require("../models/Notification");

// 🛒 Client places order (CLIENT ONLY)
exports.createOrder = async (req, res) => {
  try {
    // ✅ Extra safety (even though route already has roleMiddleware)
    if (req.user.role !== "client") {
      return res.status(403).json({ message: "Only clients can place orders." });
    }

    const { gigId } = req.body;
    if (!gigId) {
      return res.status(400).json({ message: "gigId is required" });
    }

    const gig = await Gig.findById(gigId).select("freelancer price");
    if (!gig) {
      return res.status(404).json({ message: "Gig not found" });
    }

    // ✅ Block ordering your own gig
    if (String(gig.freelancer) === String(req.user.id)) {
      return res.status(400).json({ message: "You cannot order your own gig." });
    }

    // ✅ (Recommended) Prevent duplicate pending/in-progress order for same gig by same client
    const existing = await Order.findOne({
      gig: gig._id,
      client: req.user.id,
      status: { $in: ["pending", "in-progress"] },
    });

    if (existing) {
      return res.status(400).json({
        message: "You already have an active order for this gig.",
        orderId: existing._id,
      });
    }

    const newOrder = await Order.create({
      gig: gig._id,
      client: req.user.id,
      freelancer: gig.freelancer,
      price: gig.price,
      status: "pending",
      paymentStatus: "unpaid",
    });

    // 🔔 Notify Freelancer
    await Notification.create({
      user: gig.freelancer,
      type: "order",
      message: "You received a new order.",
      link: newOrder._id.toString(),
    });

    res.status(201).json({
      message: "Order placed successfully",
      order: newOrder,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 📋 Get orders (role based)
exports.getMyOrders = async (req, res) => {
  try {
    let orders;

    if (req.user.role === "client") {
      orders = await Order.find({ client: req.user.id })
        .populate("gig")
        .populate("freelancer", "username email");
    } else {
      orders = await Order.find({ freelancer: req.user.id })
        .populate("gig")
        .populate("client", "username email");
    }

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🔄 Update Order Status (Freelancer only)
exports.updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (order.freelancer.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    order.status = req.body.status;
    await order.save();

    // 🔔 Notify Client when completed
    if (req.body.status === "completed") {
      await Notification.create({
        user: order.client,
        type: "order",
        message: "Your order has been completed.",
        link: order._id.toString(),
      });
    }

    res.json({
      message: "Order status updated",
      order,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 💳 Simulate Payment (Client only)
exports.simulatePayment = async (req, res) => {
  try {
    const { paymentMethod } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // Only client can pay
    if (order.client.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    if (order.paymentStatus === "paid") {
      return res.status(400).json({ message: "Order already paid" });
    }

    order.paymentStatus = "paid";
    order.paymentMethod = paymentMethod;

    await order.save();

    res.json({
      message: "Payment successful (simulated)",
      order,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
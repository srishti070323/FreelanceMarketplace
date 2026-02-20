const Review = require("../models/Review");
const Order = require("../models/Order");
const Gig = require("../models/Gig");
const Notification = require("../models/Notification");

// Create Review (Client Only, After Completed Order)
exports.createReview = async (req, res) => {
  try {
    const { orderId, rating, comment } = req.body;

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (order.client.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    if (order.status !== "completed") {
      return res.status(400).json({ message: "Order must be completed to review" });
    }

    const existingReview = await Review.findOne({ order: orderId });
    if (existingReview) {
      return res.status(400).json({ message: "Review already submitted" });
    }

    const newReview = await Review.create({
      order: order._id,
      gig: order.gig,
      client: order.client,
      freelancer: order.freelancer,
      rating,
      comment,
    });

    const reviews = await Review.find({ gig: order.gig });
    const totalReviews = reviews.length;
    const averageRating =
      reviews.reduce((acc, item) => acc + item.rating, 0) / totalReviews;

    await Gig.findByIdAndUpdate(order.gig, { averageRating, totalReviews });

    await Notification.create({
      user: order.freelancer,
      type: "review",
      message: "You received a new review.",
      link: order.gig.toString(),
    });

    res.status(201).json({
      message: "Review submitted successfully",
      review: newReview,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Reviews for a Gig (Public)
exports.getGigReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ gig: req.params.gigId })
      .populate("client", "username")
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ NEW: Get logged-in client's given reviews
exports.getMyReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ client: req.user.id })
      .populate("gig", "title price")
      .populate("freelancer", "username email")
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
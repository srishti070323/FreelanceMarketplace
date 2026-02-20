const express = require("express");
const router = express.Router();

const {
  createReview,
  getGigReviews,
  getMyReviews,
} = require("../controllers/reviewController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

// ✅ Get my given reviews (Client only)
router.get(
  "/my",
  authMiddleware,
  roleMiddleware(["client"]),
  getMyReviews
);

// Create Review (Client Only)
router.post(
  "/",
  authMiddleware,
  roleMiddleware(["client"]),
  createReview
);

// Get Reviews for a Gig (Public)
router.get("/:gigId", getGigReviews);

module.exports = router;
const express = require("express");
const router = express.Router();
const {
  createGig,
  getAllGigs,
  getGigById,
  deleteGig,
  updateGig
} = require("../controllers/gigController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

// Create Gig (Freelancer Only)
router.post(
  "/",
  authMiddleware,
  roleMiddleware(["freelancer"]),
  createGig
);

// Get All Gigs (Public)
router.get("/", getAllGigs);

// Get Single Gig
router.get("/:id", getGigById);

// Delete Gig (Owner Only)
router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware(["freelancer"]),
  deleteGig
);

// Update Gig (Owner Only)
router.put(
  "/:id",
  authMiddleware,
  roleMiddleware(["freelancer"]),
  updateGig
);

module.exports = router;

const express = require("express");
const router = express.Router();
const { register, login } = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");

// Register
router.post("/register", register);

// Login
router.post("/login", login);

// Profile (Any Logged-in User)
router.get("/profile", authMiddleware, (req, res) => {
  res.json({
    message: "User profile accessed successfully",
    user: req.user,
  });
});

module.exports = router;

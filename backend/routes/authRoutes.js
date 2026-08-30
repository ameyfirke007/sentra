const express = require("express");

const {
  registerUser,
  loginUser,
  logoutUser,
} = require("../controllers/authController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Register
router.post("/register", registerUser);

// Login
router.post("/login", loginUser);

// Logout
router.post("/logout", logoutUser);

// Test protected route
router.get("/me", authMiddleware, (req, res) => {
  res.status(200).json({
    message: "Authentication successful.",
    user: req.user,
  });
});

module.exports = router;
const express = require("express");

const {
  registerUser,
  loginUser,
  getMe,
  logoutUser,
  resetPassword,
  updateProfile,
  adminCreateUser,
  adminGetUsers,
  adminDeleteUser,
} = require("../controllers/authController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

// Public auth endpoints
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);
router.post("/reset-password", resetPassword);

// Authenticated session check & profile
router.get("/me", authMiddleware, getMe);
router.put("/profile", authMiddleware, updateProfile);

// Admin user management endpoints
router.post("/admin/users", authMiddleware, roleMiddleware("admin"), adminCreateUser);
router.get("/admin/users", authMiddleware, roleMiddleware("admin"), adminGetUsers);
router.delete("/admin/users/:id", authMiddleware, roleMiddleware("admin"), adminDeleteUser);

module.exports = router;
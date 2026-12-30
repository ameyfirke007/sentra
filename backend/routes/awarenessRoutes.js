const express = require("express");
const {
  getAwarenessItems,
  createAwarenessItem,
  updateAwarenessItem,
  deleteAwarenessItem,
} = require("../controllers/awarenessController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

// Public read — shown in Home, Awareness Hub, Student, Staff, and Admin dashboards
router.get("/", getAwarenessItems);

// Admin-only mutations
router.post("/", authMiddleware, roleMiddleware("admin"), createAwarenessItem);
router.put("/:id", authMiddleware, roleMiddleware("admin"), updateAwarenessItem);
router.delete("/:id", authMiddleware, roleMiddleware("admin"), deleteAwarenessItem);

module.exports = router;

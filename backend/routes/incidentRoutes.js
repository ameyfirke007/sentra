const express = require("express");
const {
  createIncident,
  getMyIncidents,
  trackIncidentByReferenceId,
  getAllIncidentsAdmin,
  updateIncidentStatus,
  assignIncident,
  resolveIncidentOutcome,
  getAdminStats,
} = require("../controllers/incidentController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

// ==========================================
// STUDENT & STAFF USER ENDPOINTS
// ==========================================
router.post("/", authMiddleware, upload.single("file"), createIncident);
router.get("/my", authMiddleware, getMyIncidents);
router.get("/track/:refId", trackIncidentByReferenceId);

// ==========================================
// ADMINISTRATOR PROTECTED ENDPOINTS
// ==========================================
router.get("/admin/all", authMiddleware, roleMiddleware("admin"), getAllIncidentsAdmin);
router.get("/admin/stats", authMiddleware, roleMiddleware("admin"), getAdminStats);
router.patch("/admin/:id/status", authMiddleware, roleMiddleware("admin"), updateIncidentStatus);
router.patch("/admin/:id/assign", authMiddleware, roleMiddleware("admin"), assignIncident);
router.post("/admin/:id/outcome", authMiddleware, roleMiddleware("admin"), resolveIncidentOutcome);

module.exports = router;

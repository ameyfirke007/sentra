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
const { uploadEvidence } = require("../middleware/uploadMiddleware");

const router = express.Router();

// ==========================================
// STUDENT & STAFF USER ENDPOINTS
// ==========================================
router.post("/", authMiddleware, uploadEvidence, createIncident);
router.get("/my", authMiddleware, getMyIncidents);
router.get("/track/:refId", trackIncidentByReferenceId);

// ==========================================
// STAFF & ADMINISTRATOR PROTECTED ENDPOINTS
// ==========================================
router.get("/admin/all", authMiddleware, roleMiddleware("admin", "staff"), getAllIncidentsAdmin);
router.get("/admin/stats", authMiddleware, roleMiddleware("admin", "staff"), getAdminStats);
router.get("/staff/all", authMiddleware, roleMiddleware("admin", "staff"), getAllIncidentsAdmin);
router.get("/staff/stats", authMiddleware, roleMiddleware("admin", "staff"), getAdminStats);

router.patch("/admin/:id/status", authMiddleware, roleMiddleware("admin", "staff"), updateIncidentStatus);
router.patch("/admin/:id/assign", authMiddleware, roleMiddleware("admin", "staff"), assignIncident);
router.post("/admin/:id/outcome", authMiddleware, roleMiddleware("admin", "staff"), resolveIncidentOutcome);

module.exports = router;

const Incident = require("../models/Incident");
const User = require("../models/User");
const Notification = require("../models/Notification");

/**
 * Generate collision-resistant unique Reference ID: SNT-YYYY-XXXXX
 */
const generateReferenceId = async () => {
  const year = new Date().getFullYear();
  let isUnique = false;
  let referenceId = "";
  let attempts = 0;

  while (!isUnique && attempts < 10) {
    attempts++;
    const randomCode = Math.floor(10000 + Math.random() * 90000);
    referenceId = `SNT-${year}-${randomCode}`;
    const existing = await Incident.findOne({ referenceId });
    if (!existing) {
      isUnique = true;
    }
  }

  return referenceId || `SNT-${year}-${Date.now().toString().slice(-5)}`;
};

// ==========================================
// 1. CREATE INCIDENT (Student / Staff)
// ==========================================
const createIncident = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      location,
      isAnonymous,
      incidentDate,
    } = req.body;

    if (!title || !description || !category || !location) {
      return res.status(400).json({
        message: "Title, description, category, and location are required.",
      });
    }

    const userId = req.user?.userId;
    let reporterName = "Anonymous Reporter";

    const user = await User.findById(userId);

    const isAnon = isAnonymous === true || isAnonymous === "true";

    if (!isAnon && user) {
      reporterName = user.name || user.username || "Student";
    }

    const referenceId = await generateReferenceId();

    // Process file attachment if uploaded
    const attachments = [];
    if (req.file) {
      attachments.push({
        filename: req.file.filename,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size,
        path: `/uploads/${req.file.filename}`,
        uploadedAt: new Date(),
      });
    }

    const incident = await Incident.create({
      referenceId,
      title: title.trim(),
      description: description.trim(),
      category,
      location: location.trim(),
      incidentDate: incidentDate ? new Date(incidentDate) : new Date(),
      status: "Pending",
      isAnonymous: isAnon,
      reporter: userId || null,
      reporterName: isAnon ? "Anonymous Reporter" : reporterName,
      attachments,
      statusHistory: [
        {
          status: "Pending",
          changedBy: userId,
          changedAt: new Date(),
          comment: "Incident report submitted.",
        },
      ],
    });

    // Create In-App Notification for user (FR-10)
    if (userId) {
      await Notification.create({
        recipient: userId,
        title: "Report Submitted Successfully",
        message: `Your incident report #${incident.referenceId} (${incident.title}) has been submitted and is currently Pending review.`,
        referenceId: incident.referenceId,
        type: "submission",
      });
    }

    res.status(201).json({
      message: "Incident report submitted successfully.",
      referenceId: incident.referenceId,
      incident: {
        id: incident._id,
        referenceId: incident.referenceId,
        title: incident.title,
        category: incident.category,
        status: incident.status,
        attachments: incident.attachments,
        createdAt: incident.createdAt,
      },
    });
  } catch (error) {
    console.error("Error creating incident:", error);
    res.status(500).json({
      message: "Server error while submitting incident report.",
      error: error.message,
    });
  }
};

// ==========================================
// 2. GET MY INCIDENTS (Student / Staff)
// ==========================================
const getMyIncidents = async (req, res) => {
  try {
    const userId = req.user.userId;

    const incidents = await Incident.find({ reporter: userId })
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      count: incidents.length,
      incidents,
    });
  } catch (error) {
    console.error("Error fetching user incidents:", error);
    res.status(500).json({
      message: "Server error while fetching your incident reports.",
    });
  }
};

// ==========================================
// 3. TRACK INCIDENT BY REFERENCE ID (Public)
// ==========================================
const trackIncidentByReferenceId = async (req, res) => {
  try {
    const { refId } = req.params;

    if (!refId) {
      return res.status(400).json({ message: "Reference ID is required." });
    }

    const incident = await Incident.findOne({
      referenceId: refId.trim().toUpperCase(),
    })
      .select("referenceId title description category status location createdAt outcome assignedTo statusHistory")
      .lean();

    if (!incident) {
      return res.status(404).json({
        message: `No incident found with Reference ID: ${refId}`,
      });
    }

    res.status(200).json({
      incident,
    });
  } catch (error) {
    console.error("Error tracking incident:", error);
    res.status(500).json({
      message: "Server error while tracking incident.",
    });
  }
};

// ==========================================
// 4. GET ALL INCIDENTS (Admin Only)
// ==========================================
const getAllIncidentsAdmin = async (req, res) => {
  try {
    const { status, category, search } = req.query;
    const filter = {};

    if (status && status !== "All") {
      filter.status = status;
    }

    if (category && category !== "All") {
      filter.category = category;
    }

    if (search) {
      filter.$or = [
        { referenceId: { $regex: search.trim(), $options: "i" } },
        { title: { $regex: search.trim(), $options: "i" } },
        { location: { $regex: search.trim(), $options: "i" } },
      ];
    }

    const rawIncidents = await Incident.find(filter)
      .populate("reporter", "name email username role")
      .sort({ createdAt: -1 })
      .lean();

    // Zero-Leakage Privacy Sanitizer: Ensure anonymous reports reveal no reporter identity
    const sanitizedIncidents = rawIncidents.map((inc) => {
      if (inc.isAnonymous) {
        return {
          ...inc,
          reporter: undefined,
          reporterName: "Anonymous Reporter",
          submittedBy: "Anonymous",
        };
      }
      return {
        ...inc,
        submittedBy: inc.reporter?.role
          ? inc.reporter.role.charAt(0).toUpperCase() + inc.reporter.role.slice(1)
          : "Student",
      };
    });

    res.status(200).json({
      total: sanitizedIncidents.length,
      incidents: sanitizedIncidents,
    });
  } catch (error) {
    console.error("Error fetching all incidents for admin:", error);
    res.status(500).json({
      message: "Server error while retrieving incidents.",
    });
  }
};

// ==========================================
// 5. UPDATE INCIDENT STATUS (Admin Only)
// ==========================================
const updateIncidentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, comment } = req.body;

    const validStatuses = ["Pending", "In Review", "Resolved", "Dismissed"];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        message: `Invalid status. Must be one of: ${validStatuses.join(", ")}`,
      });
    }

    const incident = await Incident.findById(id);

    if (!incident) {
      return res.status(404).json({ message: "Incident not found." });
    }

    const oldStatus = incident.status;
    incident.status = status;
    incident.statusHistory.push({
      status,
      changedBy: req.user.userId,
      changedAt: new Date(),
      comment: comment || `Status updated from ${oldStatus} to ${status}`,
    });

    await incident.save();

    // Trigger Notification to Reporter (FR-10)
    if (incident.reporter) {
      await Notification.create({
        recipient: incident.reporter,
        title: `Incident #${incident.referenceId} Status Updated`,
        message: `Your incident status has been updated to "${status}". ${comment || ""}`,
        referenceId: incident.referenceId,
        type: "status_change",
      });
    }

    res.status(200).json({
      message: `Incident status updated to '${status}' successfully.`,
      incident,
    });
  } catch (error) {
    console.error("Error updating incident status:", error);
    res.status(500).json({
      message: "Server error while updating status.",
    });
  }
};

// ==========================================
// 6. ASSIGN INCIDENT INVESTIGATOR (Admin Only)
// ==========================================
const assignIncident = async (req, res) => {
  try {
    const { id } = req.params;
    const { assignedTo } = req.body;

    if (!assignedTo) {
      return res.status(400).json({ message: "assignedTo field is required." });
    }

    const incident = await Incident.findById(id);

    if (!incident) {
      return res.status(404).json({ message: "Incident not found." });
    }

    incident.assignedTo = assignedTo.trim();
    if (incident.status === "Pending") {
      incident.status = "In Review";
      incident.statusHistory.push({
        status: "In Review",
        changedBy: req.user.userId,
        changedAt: new Date(),
        comment: `Assigned to ${assignedTo.trim()}`,
      });
    }

    await incident.save();

    // Trigger notification
    if (incident.reporter) {
      await Notification.create({
        recipient: incident.reporter,
        title: `Investigation Assigned for #${incident.referenceId}`,
        message: `Your report has been assigned to "${assignedTo.trim()}" and is currently In Review.`,
        referenceId: incident.referenceId,
        type: "assignment",
      });
    }

    res.status(200).json({
      message: `Incident successfully assigned to ${assignedTo}.`,
      incident,
    });
  } catch (error) {
    console.error("Error assigning incident:", error);
    res.status(500).json({
      message: "Server error while assigning incident.",
    });
  }
};

// ==========================================
// 7. RECORD OUTCOME & RESOLVE (Admin Only)
// ==========================================
const resolveIncidentOutcome = async (req, res) => {
  try {
    const { id } = req.params;
    const { summary, actionTaken } = req.body;

    if (!summary) {
      return res.status(400).json({
        message: "Resolution summary is required to close an incident.",
      });
    }

    const incident = await Incident.findById(id);

    if (!incident) {
      return res.status(404).json({ message: "Incident not found." });
    }

    incident.status = "Resolved";
    incident.outcome = {
      summary: summary.trim(),
      actionTaken: actionTaken ? actionTaken.trim() : "",
      resolvedBy: req.user.userId,
      resolvedAt: new Date(),
    };

    incident.statusHistory.push({
      status: "Resolved",
      changedBy: req.user.userId,
      changedAt: new Date(),
      comment: `Case resolved: ${summary.trim()}`,
    });

    await incident.save();

    // Trigger Notification for Case Closure (FR-10)
    if (incident.reporter) {
      await Notification.create({
        recipient: incident.reporter,
        title: `Incident #${incident.referenceId} Resolved`,
        message: `Your incident report has been resolved. Outcome: ${summary.trim()}`,
        referenceId: incident.referenceId,
        type: "resolution",
      });
    }

    res.status(200).json({
      message: "Incident resolved and outcome recorded successfully.",
      incident,
    });
  } catch (error) {
    console.error("Error resolving incident:", error);
    res.status(500).json({
      message: "Server error while resolving incident.",
    });
  }
};

// ==========================================
// 8. GET ADMIN METRICS & STATS (Admin Only)
// ==========================================
const getAdminStats = async (req, res) => {
  try {
    const total = await Incident.countDocuments();
    const pending = await Incident.countDocuments({ status: "Pending" });
    const inReview = await Incident.countDocuments({ status: "In Review" });
    const resolved = await Incident.countDocuments({ status: "Resolved" });
    const dismissed = await Incident.countDocuments({ status: "Dismissed" });

    // Category aggregation
    const categoryStats = await Incident.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]);

    const categories = {};
    categoryStats.forEach((cat) => {
      categories[cat._id] = cat.count;
    });

    res.status(200).json({
      stats: {
        total,
        pending,
        inReview,
        resolved,
        dismissed,
        categories,
      },
    });
  } catch (error) {
    console.error("Error computing admin stats:", error);
    res.status(500).json({
      message: "Server error while computing statistics.",
    });
  }
};

module.exports = {
  createIncident,
  getMyIncidents,
  trackIncidentByReferenceId,
  getAllIncidentsAdmin,
  updateIncidentStatus,
  assignIncident,
  resolveIncidentOutcome,
  getAdminStats,
};

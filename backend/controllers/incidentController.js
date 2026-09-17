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
      incidentDescription,
      category,
      incidentCategory,
      priority,
      priorityLevel,
      type,
      location,
      isAnonymous,
      incidentDate,
    } = req.body;

    const chosenCategory = category || incidentCategory || "Others";
    const chosenDescription = (description || incidentDescription || "").trim();
    const chosenLocation = (location || "").trim();
    const chosenPriority = priority || priorityLevel || "Medium";
    const chosenType = type || "Security";
    const chosenTitle = (title && title.trim()) || `${chosenCategory} Incident at ${chosenLocation || "Campus"}`;

    if (!chosenCategory || !chosenLocation || !chosenDescription) {
      return res.status(400).json({
        message: "Category, location, and incident description are required.",
      });
    }

    const userId = req.user?.userId;
    let reporterName = "Anonymous Reporter";

    const user = userId ? await User.findById(userId) : null;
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
      title: chosenTitle,
      description: chosenDescription,
      category: chosenCategory,
      priority: chosenPriority,
      type: chosenType,
      location: chosenLocation,
      incidentDate: incidentDate ? new Date(incidentDate) : new Date(),
      status: "Pending",
      isAnonymous: isAnon,
      reporter: userId || null,
      reporterName: isAnon ? "Anonymous Reporter" : reporterName,
      attachments,
      statusHistory: [
        {
          status: "Pending",
          changedBy: userId || null,
          changedAt: new Date(),
          comment: "Incident report submitted.",
        },
      ],
    });

    // 1. Notification for Student Reporter
    if (userId) {
      await Notification.create({
        recipient: userId,
        title: "Report Submitted Successfully",
        message: `Your incident report #${incident.referenceId} (${incident.title}) has been submitted and is currently Pending review.`,
        referenceId: incident.referenceId,
        type: "submission",
      });
    }

    // 2. Notification for Staff & Admin Members (FR-10, Requirement 37)
    const staffAndAdmins = await User.find({ role: { $in: ["staff", "admin"] } }).select("_id");
    const staffNotifications = staffAndAdmins.map((adminOrStaff) => ({
      recipient: adminOrStaff._id,
      title: `New Incident Reported #${incident.referenceId}`,
      message: `A new ${chosenCategory} incident [${chosenPriority} Priority] was reported at ${chosenLocation}.`,
      referenceId: incident.referenceId,
      type: "alert",
    }));

    if (staffNotifications.length > 0) {
      await Notification.insertMany(staffNotifications);
    }

    res.status(201).json({
      message: "Incident report submitted successfully.",
      referenceId: incident.referenceId,
      incident: {
        id: incident._id,
        referenceId: incident.referenceId,
        title: incident.title,
        category: incident.category,
        priority: incident.priority,
        type: incident.type,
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
      .select("referenceId title description category priority type status location incidentDate createdAt outcome assignedTo statusHistory attachments")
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
// 4. GET ALL INCIDENTS (Staff & Admin)
// ==========================================
const getAllIncidentsAdmin = async (req, res) => {
  try {
    const { status, category, priority, search } = req.query;
    const filter = {};

    if (status && status !== "All") {
      if (status === "Under Review") {
        filter.status = { $in: ["Under Review", "In Review"] };
      } else {
        filter.status = status;
      }
    }

    if (category && category !== "All") {
      filter.category = category;
    }

    if (priority && priority !== "All") {
      filter.priority = priority;
    }

    if (search) {
      filter.$or = [
        { referenceId: { $regex: search.trim(), $options: "i" } },
        { title: { $regex: search.trim(), $options: "i" } },
        { location: { $regex: search.trim(), $options: "i" } },
        { reporterName: { $regex: search.trim(), $options: "i" } },
      ];
    }

    const rawIncidents = await Incident.find(filter)
      .populate("reporter", "name email username role")
      .sort({ createdAt: -1 })
      .lean();

    // Zero-Leakage Privacy Sanitizer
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
        submittedBy: inc.reporterName || (inc.reporter?.name || "Student"),
      };
    });

    res.status(200).json({
      total: sanitizedIncidents.length,
      incidents: sanitizedIncidents,
    });
  } catch (error) {
    console.error("Error fetching incidents for staff/admin:", error);
    res.status(500).json({
      message: "Server error while retrieving incidents.",
    });
  }
};

// ==========================================
// 5. UPDATE INCIDENT STATUS (Staff & Admin)
// ==========================================
const updateIncidentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, comment } = req.body;

    const validStatuses = ["Pending", "Under Review", "In Review", "In Progress", "Resolved", "Dismissed"];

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

    // Trigger Notification to Reporter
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
// 6. ASSIGN INCIDENT INVESTIGATOR (Staff & Admin)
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
      incident.status = "In Progress";
      incident.statusHistory.push({
        status: "In Progress",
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
        message: `Your report has been assigned to "${assignedTo.trim()}" and is currently In Progress.`,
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
// 7. RECORD OUTCOME & RESOLVE (Staff & Admin)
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

    // Trigger Notification for Case Closure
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
// 8. GET STATS, GRAPHS & OFFICERS (Staff & Admin)
// ==========================================
const getAdminStats = async (req, res) => {
  try {
    const total = await Incident.countDocuments();
    const pending = await Incident.countDocuments({ status: "Pending" });
    const underReview = await Incident.countDocuments({ status: { $in: ["Under Review", "In Review"] } });
    const inProgress = await Incident.countDocuments({ status: "In Progress" });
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

    // Graph 1: Reports by Day (Last 7 days of actual incidents)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const dailyIncidents = await Incident.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Build complete 7-day array
    const reportsByDay = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const found = dailyIncidents.find((item) => item._id === dateStr);
      reportsByDay.push({
        date: dateStr,
        day: d.toLocaleDateString(undefined, { weekday: "short" }),
        count: found ? found.count : 0,
      });
    }

    // Graph 2: Intake vs Cleared / Resolved
    const intakeVsCleared = {
      intake: total,
      cleared: resolved,
      inProgress: pending + underReview + inProgress,
    };

    // Campus Safety Officers List
    const staffOfficers = await User.find({ role: { $in: ["staff", "admin"] } })
      .select("name email role username")
      .lean();

    const officersWithAssignments = await Promise.all(
      staffOfficers.map(async (officer) => {
        const activeCases = await Incident.countDocuments({
          assignedTo: { $regex: officer.name, $options: "i" },
          status: { $nin: ["Resolved", "Dismissed"] },
        });
        return {
          id: officer._id,
          name: officer.name,
          email: officer.email,
          role: officer.role,
          activeCases: activeCases || 0,
        };
      })
    );

    res.status(200).json({
      stats: {
        total,
        pending,
        underReview,
        inReview: underReview,
        inProgress,
        resolved,
        dismissed,
        categories,
        reportsByDay,
        intakeVsCleared,
        officers: officersWithAssignments,
      },
    });
  } catch (error) {
    console.error("Error computing stats and graphs:", error);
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

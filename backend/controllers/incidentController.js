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

/**
 * Normalizes any status to strictly: "Pending", "In Review", or "Resolved" ONLY.
 */
const normalizeStatus = (status) => {
  if (status === "Under Review" || status === "In Progress" || status === "In Review") {
    return "In Review";
  }
  if (status === "Resolved" || status === "Dismissed") {
    return "Resolved";
  }
  return "Pending";
};

/**
 * Checks whether the given staff user is the assigned handler for an incident.
 */
const isAssignedStaffForIncident = (incident, user) => {
  if (!incident || !user) return false;
  if (incident.assignedAdmin && user._id && incident.assignedAdmin.toString() === user._id.toString()) {
    return true;
  }
  const assignedStr = (incident.assignedTo || "").trim().toLowerCase();
  if (!assignedStr || assignedStr === "not assigned" || assignedStr === "unassigned") {
    return false;
  }
  const userName = (user.name || "").trim().toLowerCase();
  const userUsername = (user.username || "").trim().toLowerCase();
  return (
    (userName && assignedStr === userName) ||
    (userUsername && assignedStr === userUsername)
  );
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

    // Process evidence attachments (prioritizing Cloudinary uploaded evidence)
    const attachments = [];
    const seenIdentifiers = new Set();

    // 1. Process Cloudinary pre-uploaded files list from request body
    const rawPreuploaded =
      req.body.evidenceList ||
      req.body.uploadedAttachments ||
      req.body.attachments;

    if (rawPreuploaded) {
      try {
        const parsed =
          typeof rawPreuploaded === "string"
            ? JSON.parse(rawPreuploaded)
            : rawPreuploaded;
        if (Array.isArray(parsed)) {
          for (const item of parsed) {
            const itemUrl = item.url || item.path || "";
            const key =
              item.original_name ||
              item.name ||
              item.public_id ||
              itemUrl;
            if (itemUrl && !seenIdentifiers.has(key)) {
              seenIdentifiers.add(key);
              attachments.push({
                filename:
                  item.filename || item.public_id || item.original_name || "evidence",
                originalName:
                  item.original_name || item.name || "Evidence File",
                mimeType: item.mime_type || item.type || "image/jpeg",
                size: item.size || 0,
                path: itemUrl,
                uploadedAt: new Date(),
              });
            }
          }
        }
      } catch (err) {
        console.warn("Could not parse pre-uploaded attachments:", err.message);
      }
    }

    // 2. Fallback: if no pre-uploaded evidenceList, check req.files
    if (attachments.length === 0) {
      const allUploadedFiles = [];
      if (req.files) {
        if (Array.isArray(req.files)) {
          allUploadedFiles.push(...req.files);
        } else if (typeof req.files === "object") {
          if (req.files.files && Array.isArray(req.files.files)) {
            allUploadedFiles.push(...req.files.files);
          } else if (req.files.file && Array.isArray(req.files.file)) {
            allUploadedFiles.push(...req.files.file);
          }
        }
      }
      if (req.file) {
        allUploadedFiles.push(req.file);
      }

      for (const file of allUploadedFiles) {
        const key = file.originalname || file.filename;
        if (!seenIdentifiers.has(key)) {
          seenIdentifiers.add(key);
          attachments.push({
            filename: file.filename,
            originalName: file.originalname,
            mimeType: file.mimetype,
            size: file.size,
            path: `/uploads/${file.filename}`,
            uploadedAt: new Date(),
          });
        }
      }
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
      assignedTo: "Not Assigned",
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

    const normalizedIncidents = incidents.map((inc) => ({
      ...inc,
      status: normalizeStatus(inc.status),
      assignedTo: inc.assignedTo && inc.assignedTo !== "Unassigned" ? inc.assignedTo : "Not Assigned",
    }));

    res.status(200).json({
      count: normalizedIncidents.length,
      incidents: normalizedIncidents,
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

    incident.status = normalizeStatus(incident.status);
    incident.assignedTo =
      incident.assignedTo && incident.assignedTo !== "Unassigned"
        ? incident.assignedTo
        : "Not Assigned";
    if (incident.statusHistory && Array.isArray(incident.statusHistory)) {
      incident.statusHistory = incident.statusHistory.map((h) => ({
        ...h,
        status: normalizeStatus(h.status),
      }));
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
      if (status === "In Review" || status === "Under Review" || status === "In Progress") {
        filter.status = { $in: ["In Review", "Under Review", "In Progress"] };
      } else if (status === "Resolved" || status === "Dismissed") {
        filter.status = { $in: ["Resolved", "Dismissed"] };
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

    // Zero-Leakage Privacy Sanitizer with Strict Status Normalization
    const sanitizedIncidents = rawIncidents.map((inc) => {
      const cleanStatus = normalizeStatus(inc.status);
      const cleanAssignedTo =
        inc.assignedTo && inc.assignedTo !== "Unassigned"
          ? inc.assignedTo
          : "Not Assigned";
      if (inc.isAnonymous) {
        return {
          ...inc,
          status: cleanStatus,
          assignedTo: cleanAssignedTo,
          reporter: undefined,
          reporterName: "Anonymous Reporter",
          submittedBy: "Anonymous",
        };
      }
      return {
        ...inc,
        status: cleanStatus,
        assignedTo: cleanAssignedTo,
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

    const validStatuses = ["Pending", "In Review", "Resolved"];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        message: `Invalid status. Must be one of: ${validStatuses.join(", ")}`,
      });
    }

    const incident = await Incident.findById(id);

    if (!incident) {
      return res.status(404).json({ message: "Incident not found." });
    }

    // Only admin OR the assigned staff member can change incident status
    if (req.user.role !== "admin") {
      const currentUser = await User.findById(req.user.userId).select("name username role").lean();
      if (!currentUser || !isAssignedStaffForIncident(incident, currentUser)) {
        const assignedLabel =
          incident.assignedTo &&
          incident.assignedTo !== "Not Assigned" &&
          incident.assignedTo !== "Unassigned"
            ? `Only ${incident.assignedTo} can change this incident's status.`
            : "This incident is not assigned to you. Only the assigned staff member can change its status.";
        return res.status(403).json({
          message: `Access denied. ${assignedLabel}`,
        });
      }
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

    const trimmedAssignedTo = assignedTo.trim();
    const escapedName = trimmedAssignedTo.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const matchedStaffUser = await User.findOne({
      role: "staff",
      $or: [
        { name: new RegExp("^" + escapedName + "$", "i") },
        { username: new RegExp("^" + escapedName + "$", "i") },
      ],
    });

    incident.assignedTo = trimmedAssignedTo;
    incident.assignedAdmin = matchedStaffUser ? matchedStaffUser._id : undefined;
    if (incident.status === "Pending") {
      incident.status = "In Review";
      incident.statusHistory.push({
        status: "In Review",
        changedBy: req.user.userId,
        changedAt: new Date(),
        comment: `Assigned to ${trimmedAssignedTo}`,
      });
    }

    await incident.save();

    const now = new Date();
    const formattedDate = now.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    const formattedTime = now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    // 1. Notify the assigned staff member in MongoDB
    try {
      if (matchedStaffUser) {
        await Notification.create({
          recipient: matchedStaffUser._id,
          title: `Assigned to Incident #${incident.referenceId}`,
          message: `You are assigned to incident #${incident.referenceId} (${incident.category || "Incident"} - "${incident.title || "Report"}") on ${formattedDate} at ${formattedTime}. Location: ${incident.location || "Campus"}.`,
          referenceId: incident.referenceId,
          type: "assignment",
        });
      }
    } catch (notifErr) {
      console.warn("Failed to notify assigned staff:", notifErr.message);
    }

    // 2. Notify the reporter student
    if (incident.reporter) {
      try {
        await Notification.create({
          recipient: incident.reporter,
          title: `Investigation Assigned for #${incident.referenceId}`,
          message: `Your report #${incident.referenceId} has been assigned to "${trimmedAssignedTo}" on ${formattedDate} at ${formattedTime} and is currently In Review.`,
          referenceId: incident.referenceId,
          type: "assignment",
        });
      } catch (reporterNotifErr) {
        console.warn("Failed to notify reporter:", reporterNotifErr.message);
      }
    }

    res.status(200).json({
      message: `Incident successfully assigned to ${trimmedAssignedTo}.`,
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

    // Only admin OR the assigned staff member can resolve an incident
    if (req.user.role !== "admin") {
      const currentUser = await User.findById(req.user.userId).select("name username role").lean();
      if (!currentUser || !isAssignedStaffForIncident(incident, currentUser)) {
        const assignedLabel =
          incident.assignedTo &&
          incident.assignedTo !== "Not Assigned" &&
          incident.assignedTo !== "Unassigned"
            ? `Only ${incident.assignedTo} can resolve this incident.`
            : "This incident is not assigned to you. Only the assigned staff member can resolve it.";
        return res.status(403).json({
          message: `Access denied. ${assignedLabel}`,
        });
      }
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
    const inReview = await Incident.countDocuments({
      status: { $in: ["In Review", "Under Review", "In Progress"] },
    });
    const resolved = await Incident.countDocuments({
      status: { $in: ["Resolved", "Dismissed"] },
    });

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
      inProgress: inReview,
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
        underReview: inReview,
        inReview,
        inProgress: inReview,
        resolved,
        dismissed: 0,
        categories,
        reportsByDay,
        intakeVsCleared: {
          intake: total,
          cleared: resolved,
          inProgress: inReview,
        },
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

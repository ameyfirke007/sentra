const mongoose = require("mongoose");
const AwarenessItem = require("../models/AwarenessItem");

const ALLOWED_SECTIONS = ["guideline", "helpline", "prevention", "policy", "general"];

const DEFAULT_AWARENESS_ITEMS = [
  {
    title: "Safety Guidelines",
    icon: "🛡️",
    section: "guideline",
    description: "",
    order: 1,
    items: [
      "Keep emergency helpline numbers saved on speed dial.",
      "Utilize campus designated well-lit night paths after 8:00 PM.",
      "Report broken corridor lighting and malfunctioning security doors promptly.",
      "Never leave personal belongings unattended in libraries or labs.",
    ],
  },
  {
    title: "24/7 Helplines",
    icon: "📞",
    section: "helpline",
    description: "",
    order: 2,
    items: [
      "Campus Dispatch Control: +1 (800) 555-SAFE",
      "Campus Medical Emergency: +1 (800) 555-MED1",
      "Student Counseling Support: +1 (800) 555-CARE",
      "Women Helpline / Grievance: +1 (800) 555-HELP",
    ],
  },
  {
    title: "Incident Prevention",
    icon: "🤝",
    section: "prevention",
    description: "",
    order: 3,
    items: [
      "Zero tolerance policy regarding bullying, ragging, or discrimination.",
      "Whistleblower protections are enforced by university compliance.",
      "Digital safety guidelines apply to all collegiate discussion portals.",
      "Bystander intervention support is available to all students.",
    ],
  },
];

// Seed default Awareness Hub sections once (never re-seed if admin later deletes all items)
const ensureDefaultAwarenessSeeded = async () => {
  const metaCollection = mongoose.connection.db.collection("app_meta");
  const flag = await metaCollection.findOne({ _id: "awareness_seeded" });
  if (flag) return;

  const existingCount = await AwarenessItem.countDocuments();
  if (existingCount === 0) {
    await AwarenessItem.insertMany(DEFAULT_AWARENESS_ITEMS);
  }

  await metaCollection.updateOne(
    { _id: "awareness_seeded" },
    { $set: { _id: "awareness_seeded", seededAt: new Date() } },
    { upsert: true }
  );
};

// Normalize and validate incoming awareness payload (allowlisted fields only)
const parseAwarenessPayload = (body) => {
  const title = typeof body.title === "string" ? body.title.trim() : "";
  if (!title) {
    return { error: "Section title is required." };
  }
  if (title.length > 150) {
    return { error: "Title cannot exceed 150 characters." };
  }

  const icon =
    typeof body.icon === "string" && body.icon.trim()
      ? body.icon.trim().slice(0, 16)
      : "🛡️";

  const section =
    typeof body.section === "string" && ALLOWED_SECTIONS.includes(body.section.trim())
      ? body.section.trim()
      : "general";

  const description =
    typeof body.description === "string" ? body.description.trim() : "";
  if (description.length > 1000) {
    return { error: "Description cannot exceed 1000 characters." };
  }

  let rawItems = [];
  if (Array.isArray(body.items)) {
    rawItems = body.items;
  } else if (typeof body.items === "string") {
    rawItems = body.items.split("\n");
  }

  const items = rawItems
    .filter((entry) => typeof entry === "string")
    .map((entry) => entry.trim())
    .filter(Boolean);

  if (items.length > 50) {
    return { error: "A section cannot have more than 50 points." };
  }
  if (items.some((entry) => entry.length > 300)) {
    return { error: "Each point cannot exceed 300 characters." };
  }

  if (!description && items.length === 0) {
    return { error: "Please provide a description or at least one bullet point." };
  }

  const order =
    typeof body.order === "number" && Number.isFinite(body.order)
      ? body.order
      : 0;

  return {
    data: { title, icon, section, description, items, order },
  };
};

// GET /api/awareness — Public read (all dashboards & pages)
const getAwarenessItems = async (req, res) => {
  try {
    await ensureDefaultAwarenessSeeded();

    const items = await AwarenessItem.find()
      .sort({ order: 1, createdAt: 1 })
      .lean();

    res.status(200).json({ items });
  } catch (error) {
    console.error("Error fetching awareness items:", error);
    res.status(500).json({
      message: "Server error while loading Awareness Hub content.",
    });
  }
};

// POST /api/awareness — Admin only
const createAwarenessItem = async (req, res) => {
  try {
    const parsed = parseAwarenessPayload(req.body);
    if (parsed.error) {
      return res.status(400).json({ message: parsed.error });
    }

    const count = await AwarenessItem.countDocuments();
    const created = await AwarenessItem.create({
      ...parsed.data,
      order: req.body.order !== undefined ? parsed.data.order : count + 1,
      updatedBy: req.user?.userId || null,
    });

    res.status(201).json({
      message: "Awareness Hub section created successfully.",
      item: created,
    });
  } catch (error) {
    console.error("Error creating awareness item:", error);
    res.status(500).json({
      message: "Server error while creating Awareness Hub section.",
    });
  }
};

// PUT /api/awareness/:id — Admin only
const updateAwarenessItem = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid Awareness Hub section ID." });
    }

    const parsed = parseAwarenessPayload(req.body);
    if (parsed.error) {
      return res.status(400).json({ message: parsed.error });
    }

    const updateFields = {
      title: parsed.data.title,
      icon: parsed.data.icon,
      section: parsed.data.section,
      description: parsed.data.description,
      items: parsed.data.items,
      updatedBy: req.user?.userId || null,
    };

    if (typeof req.body.order === "number" && Number.isFinite(req.body.order)) {
      updateFields.order = req.body.order;
    }

    const updated = await AwarenessItem.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Awareness Hub section not found." });
    }

    res.status(200).json({
      message: "Awareness Hub section updated successfully.",
      item: updated,
    });
  } catch (error) {
    console.error("Error updating awareness item:", error);
    res.status(500).json({
      message: "Server error while updating Awareness Hub section.",
    });
  }
};

// DELETE /api/awareness/:id — Admin only
const deleteAwarenessItem = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid Awareness Hub section ID." });
    }

    const deleted = await AwarenessItem.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: "Awareness Hub section not found." });
    }

    res.status(200).json({
      message: "Awareness Hub section deleted successfully.",
      deletedId: id,
    });
  } catch (error) {
    console.error("Error deleting awareness item:", error);
    res.status(500).json({
      message: "Server error while deleting Awareness Hub section.",
    });
  }
};

module.exports = {
  getAwarenessItems,
  createAwarenessItem,
  updateAwarenessItem,
  deleteAwarenessItem,
  DEFAULT_AWARENESS_ITEMS,
};

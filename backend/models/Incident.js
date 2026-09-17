const mongoose = require("mongoose");

const incidentSchema = new mongoose.Schema(
  {
    referenceId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Incident title is required"],
      trim: true,
      minlength: [3, "Title must be at least 3 characters"],
      maxlength: [150, "Title cannot exceed 150 characters"],
    },
    description: {
      type: String,
      required: [true, "Detailed description is required"],
      trim: true,
      minlength: [5, "Description must be at least 5 characters"],
      maxlength: [5000, "Description cannot exceed 5000 characters"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: {
        values: [
          "Bullying",
          "Harassment",
          "Safety",
          "Theft",
          "Cyberbullying",
          "Academic Misconduct",
          "Others",
        ],
        message: "{VALUE} is not a valid category",
      },
      default: "Others",
      index: true,
    },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High", "Critical"],
      default: "Medium",
      index: true,
    },
    type: {
      type: String,
      default: "Security",
      trim: true,
    },
    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true,
      maxlength: [200, "Location cannot exceed 200 characters"],
    },
    incidentDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ["Pending", "Under Review", "In Review", "In Progress", "Resolved", "Dismissed"],
      default: "Pending",
      index: true,
    },
    isAnonymous: {
      type: Boolean,
      default: false,
      index: true,
    },
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    reporterName: {
      type: String,
      default: "Anonymous",
    },
    assignedTo: {
      type: String,
      trim: true,
      default: "Unassigned",
    },
    assignedAdmin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    attachments: [
      {
        filename: String,
        originalName: String,
        mimeType: String,
        size: Number,
        path: String,
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    outcome: {
      summary: { type: String, trim: true, default: "" },
      actionTaken: { type: String, trim: true, default: "" },
      resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      resolvedAt: { type: Date },
    },
    statusHistory: [
      {
        status: { type: String, required: true },
        changedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        changedAt: { type: Date, default: Date.now },
        comment: { type: String, default: "" },
      },
    ],
  },
  {
    timestamps: true,
  }
);

// High-Performance Query Indexes
incidentSchema.index({ status: 1, createdAt: -1 });
incidentSchema.index({ reporter: 1, createdAt: -1 });
incidentSchema.index({ category: 1, status: 1 });

module.exports = mongoose.model("Incident", incidentSchema);

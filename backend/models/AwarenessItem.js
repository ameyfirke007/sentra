const mongoose = require("mongoose");

const awarenessItemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Section title is required"],
      trim: true,
      maxlength: [150, "Title cannot exceed 150 characters"],
    },
    icon: {
      type: String,
      trim: true,
      default: "🛡️",
      maxlength: [16, "Icon cannot exceed 16 characters"],
    },
    section: {
      type: String,
      enum: ["guideline", "helpline", "prevention", "policy", "general"],
      default: "general",
    },
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: [1000, "Description cannot exceed 1000 characters"],
    },
    items: {
      type: [String],
      default: [],
    },
    order: {
      type: Number,
      default: 0,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("AwarenessItem", awarenessItemSchema);

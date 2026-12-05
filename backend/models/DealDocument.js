
import mongoose from "mongoose";

const dealDocumentSchema = new mongoose.Schema(
  {
    deal: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Deal",
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      enum: [
        "loan_summary",
        "property",
        "financial",
        "legal",
        "due_diligence",
        "other",
      ],
      required: true,
    },

    description: {
      type: String,
      default: "",
    },

    fileName: {
      type: String,
      required: true,
    },

    fileUrl: {
      type: String,
      default: "",
    },

    fileType: {
      type: String,
      default: "PDF",
    },

    fileSize: {
      type: Number,
      default: 0,
    },

    visibility: {
      type: String,
      enum: ["public", "investors", "admin"],
      default: "investors",
    },

    isPublished: {
      type: Boolean,
      default: false,
    },

    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  }
);

dealDocumentSchema.index({ deal: 1, isPublished: 1, visibility: 1, createdAt: -1 });

const DealDocument =
  mongoose.models.DealDocument ||
  mongoose.model("DealDocument", dealDocumentSchema);

export default DealDocument;

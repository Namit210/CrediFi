import Deal from "../models/Deal.js";
import DealDocument from "../models/DealDocument.js";
import { isValidObjectId } from "../utils/validation.js";

const ALLOWED_CATEGORIES = new Set([
  "loan_summary",
  "property",
  "financial",
  "legal",
  "due_diligence",
  "other",
]);

// Get published document metadata for a deal with server-side authorization
export const getDealDocuments = async (req, res, next) => {
  try {
    const { dealId } = req.params;
    const { category } = req.query;

    if (!isValidObjectId(dealId)) {
      return res.status(400).json({
        success: false,
        code: "INVALID_ID",
        message: "Invalid deal identifier",
      });
    }

    if (category && category !== "all" && !ALLOWED_CATEGORIES.has(String(category))) {
      return res.status(400).json({
        success: false,
        code: "VALIDATION_ERROR",
        message: "Invalid document category filter",
      });
    }

    const dealQuery =
      req.user.role === "admin"
        ? { _id: dealId }
        : req.user.role === "borrower"
          ? { _id: dealId, $or: [{ status: "open" }, { borrowerUser: req.user._id }] }
          : { _id: dealId, status: "open" };

    const deal = await Deal.findOne(dealQuery).lean();

    if (!deal) {
      return res.status(404).json({
        success: false,
        code: "DEAL_NOT_FOUND",
        message: "Deal not found",
      });
    }

    // Server-side role & relationship authorization (VDR-004, VDR-T04, VDR-T05)
    let allowedVisibilities;
    if (req.user.role === "admin") {
      allowedVisibilities = ["public", "investors", "admin"];
    } else if (req.user.role === "investor") {
      allowedVisibilities = ["public", "investors"];
    } else if (
      req.user.role === "borrower" &&
      deal.borrowerUser &&
      String(deal.borrowerUser) === String(req.user._id)
    ) {
      allowedVisibilities = ["public", "investors"];
    } else {
      return res.status(403).json({
        success: false,
        code: "FORBIDDEN",
        message: "You do not have permission to access this deal's data room",
      });
    }

    const docFilter = {
      deal: dealId,
      isPublished: true,
      visibility: { $in: allowedVisibilities },
    };

    if (category && category !== "all") {
      docFilter.category = String(category);
    }

    // Never select or return fileUrl / internal storage keys
    const rawDocuments = await DealDocument.find(docFilter)
      .select(
        "_id deal title category description fileName fileType fileSize visibility isPublished createdAt updatedAt"
      )
      .sort({ createdAt: -1, _id: -1 })
      .lean();

    const documents = rawDocuments.map((doc) => ({
      ...doc,
      isPlaceholder: true,
      downloadAvailable: false,
    }));

    return res.status(200).json({
      success: true,
      count: documents.length,
      dealCode: deal.dealCode,
      dealTitle: deal.title,
      documents,
    });
  } catch (error) {
    return next(error);
  }
};

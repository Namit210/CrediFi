import Deal from "../models/Deal.js";
import DealDocument from "../models/DealDocument.js";
import User from "../models/User.js";

export const getInvestorOverview = async (req, res, next) => {
  try {
    const openDealsCount = await Deal.countDocuments({ status: "open" });

    return res.status(200).json({
      success: true,
      role: "investor",
      positions: [],
      summary: {
        activePositions: 0,
        totalAllocated: 0,
        openMarketplaceDeals: openDealsCount,
      },
      isPreview: true,
      notice:
        "Investor portfolio ledger and live allocations are scheduled for Phase 5. No real investments are processed in this MVP.",
    });
  } catch (error) {
    return next(error);
  }
};

export const getBorrowerOverview = async (req, res, next) => {
  try {
    const associatedDealsCount = await Deal.countDocuments({
      borrowerUser: req.user._id,
    });

    return res.status(200).json({
      success: true,
      role: "borrower",
      applications: [],
      summary: {
        associatedFacilities: associatedDealsCount,
        activeApplications: 0,
      },
      isPreview: true,
      notice:
        "Borrower loan application intake and servicing workflows are scheduled for Phase 4-5.",
    });
  } catch (error) {
    return next(error);
  }
};

export const getAdminOverview = async (req, res, next) => {
  try {
    const [statusCounts, publishedDocsCount, usersCount] = await Promise.all([
      Deal.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      DealDocument.countDocuments({ isPublished: true }),
      User.countDocuments(),
    ]);

    const dealsByStatus = statusCounts.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

    return res.status(200).json({
      success: true,
      role: "admin",
      summary: {
        dealsByStatus,
        publishedDocuments: publishedDocsCount,
        registeredUsers: usersCount,
      },
      isPreview: true,
      notice:
        "Admin pipeline and underwriting review workflows are scheduled for Phase 4.",
    });
  } catch (error) {
    return next(error);
  }
};

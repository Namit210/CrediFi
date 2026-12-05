
import dotenv from "dotenv";
import mongoose from "mongoose";

import connectDB from "./config/db.js";
import Deal from "./models/Deal.js";
import DealDocument from "./models/DealDocument.js";

dotenv.config();

const seedDocuments = async () => {
  if (
    process.env.NODE_ENV === "production" &&
    !process.argv.includes("--force")
  ) {
    console.error(
      "Refusing to run seedDocuments in production without --force flag."
    );
    process.exit(1);
  }

  try {
    await connectDB();

    const deals = await Deal.find({
      status: "open",
    });

    const sampleDocuments = [];

    for (const deal of deals) {
      sampleDocuments.push(
        {
          deal: deal._id,
          title: "Loan Summary",
          category: "loan_summary",
          description: "Illustrative loan terms and structure.",
          fileName: "loan-summary-demo.pdf",
          fileType: "PDF",
          fileSize: 250000,
          visibility: "investors",
          isPublished: true,
        },
        {
          deal: deal._id,
          title: "Property Information",
          category: "property",
          description: "Illustrative property overview.",
          fileName: "property-information-demo.pdf",
          fileType: "PDF",
          fileSize: 400000,
          visibility: "investors",
          isPublished: true,
        },
        {
          deal: deal._id,
          title: "Financial Overview",
          category: "financial",
          description: "Sample financial information for demonstration.",
          fileName: "financial-overview-demo.pdf",
          fileType: "PDF",
          fileSize: 300000,
          visibility: "investors",
          isPublished: true,
        },
        {
          deal: deal._id,
          title: "Due Diligence Report",
          category: "due_diligence",
          description: "Placeholder due-diligence document.",
          fileName: "due-diligence-demo.pdf",
          fileType: "PDF",
          fileSize: 500000,
          visibility: "investors",
          isPublished: true,
        }
      );
    }

    for (const document of sampleDocuments) {
      await DealDocument.updateOne(
        {
          deal: document.deal,
          category: document.category,
        },
        {
          $set: document,
        },
        {
          upsert: true,
          runValidators: true,
        }
      );
    }

    console.log(
      `${sampleDocuments.length} sample document records processed successfully.`
    );
  } catch (error) {
    console.error("Document seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedDocuments();

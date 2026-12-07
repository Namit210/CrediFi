import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import connectDB from "./config/db.js";
import User from "./models/User.js";

dotenv.config();

const DEMO_PASSWORD = process.env.DEMO_USER_PASSWORD || "DemoPassword123!";

const demoUsers = [
  {
    name: "Demo Investor",
    email: "investor@credifi.demo",
    role: "investor",
  },
  {
    name: "Demo Borrower",
    email: "borrower@credifi.demo",
    role: "borrower",
  },
  {
    name: "Demo Admin",
    email: "admin@credifi.demo",
    role: "admin",
  },
];

const seedDemoUsers = async () => {
  if (
    process.env.NODE_ENV === "production" &&
    !process.argv.includes("--force")
  ) {
    console.error(
      "Refusing to run seedDemoUsers in production without --force flag."
    );
    process.exit(1);
  }

  try {
    await connectDB();

    const hashedPassword = await bcrypt.hash(DEMO_PASSWORD, 12);

    for (const user of demoUsers) {
      await User.updateOne(
        { email: user.email },
        {
          $set: {
            name: user.name,
            email: user.email,
            password: hashedPassword,
            role: user.role,
          },
        },
        { upsert: true, runValidators: true }
      );
    }

    console.log("Demo users seeded successfully (investor@credifi.demo, borrower@credifi.demo, admin@credifi.demo).");
  } catch (error) {
    console.error("Demo user seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedDemoUsers();

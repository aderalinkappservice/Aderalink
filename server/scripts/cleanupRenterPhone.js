const dotenv = require("dotenv");
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Property = require("../models/Property");

dotenv.config();

const cleanup = async () => {
  try {
    await connectDB();

    const result = await Property.updateMany(
      { renterPhone: { $exists: true } },
      { $unset: { renterPhone: "" } }
    );

    console.log(
      `Cleanup complete. Matched: ${result.matchedCount}, Modified: ${result.modifiedCount}`
    );
    await mongoose.connection.close();
  } catch (error) {
    console.error("Cleanup failed:", error.message);
    process.exit(1);
  }
};

cleanup();

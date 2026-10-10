require("dotenv").config({ path: require("path").resolve(__dirname, "../.env") });
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

async function seedAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    const email = "admin@home.et";
    const defaultPassword = "adminpassword123";

    let admin = await User.findOne({ email });

    if (!admin) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(defaultPassword, salt);

      admin = await User.create({
        name: "System Admin",
        email,
        password: hashedPassword,
        role: ["admin"],
        isActive: true,
      });

      console.log("Created dedicated admin account:");
      console.log(`Email: ${email}`);
      console.log(`Mock Password: ${defaultPassword}`);
    } else {
      if (!admin.role.includes("admin")) {
        admin.role.push("admin");
      }
      admin.isActive = true;
      await admin.save();
      console.log(`Admin account already exists: ${email}`);
    }

    process.exit(0);
  } catch (err) {
    console.error("Error seeding admin:", err);
    process.exit(1);
  }
}

seedAdmin();


require("dotenv").config({ path: require("path").resolve(__dirname, "../.env") });
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Admin = require("../models/Admin");
const User = require("../models/User");

async function seedAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    const email = "admin@home.et";
    const defaultPassword = "adminpassword123";

    // 1. Remove admin@home.et from User collection if it exists
    await User.deleteMany({ email: email.toLowerCase().trim() });
    console.log("Cleaned up any admin entries from User collection.");

    // 2. Ensure Biruk has only regular user roles
    const biruk = await User.findOne({ email: "biruk@home" });
    if (biruk) {
      biruk.role = ["tenant"];
      await biruk.save();
      console.log("Reset Biruk's user role to ['tenant'].");
    }

    // 3. Seed into Admin collection
    let admin = await Admin.findOne({ email });

    if (!admin) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(defaultPassword, salt);

      admin = await Admin.create({
        name: "System Administrator",
        email,
        password: hashedPassword,
        isActive: true,
      });

      console.log("Created administrator in dedicated Admin collection:");
      console.log(`Email: ${email}`);
      console.log(`Password: ${defaultPassword}`);
    } else {
      console.log(`Admin account already exists in Admin collection: ${email}`);
    }

    // Display counts
    const adminCount = await Admin.countDocuments();
    const userCount = await User.countDocuments();
    console.log(`Total in Admin collection: ${adminCount}`);
    console.log(`Total in User collection: ${userCount}`);

    process.exit(0);
  } catch (err) {
    console.error("Error seeding admin:", err);
    process.exit(1);
  }
}

seedAdmin();

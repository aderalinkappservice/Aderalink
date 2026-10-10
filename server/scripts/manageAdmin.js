require("dotenv").config({ path: require("path").resolve(__dirname, "../.env") });
const mongoose = require("mongoose");
const User = require("../models/User");

async function main() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    const emailArg = process.argv[2];
    if (!emailArg) {
      console.log("\nListing all users in DB:");
      const users = await User.find({}, "name email role isActive createdAt lastLogin");
      console.table(
        users.map((u) => ({
          id: u._id.toString(),
          name: u.name,
          email: u.email,
          role: u.role?.join(", "),
          isActive: u.isActive !== false,
          lastLogin: u.lastLogin ? u.lastLogin.toISOString() : "Never",
        }))
      );
      console.log("\nUsage: node server/scripts/manageAdmin.js <email> [promote|demote]");
      process.exit(0);
    }

    const action = process.argv[3] || "promote";
    const user = await User.findOne({ email: emailArg.toLowerCase().trim() });

    if (!user) {
      console.error(`User with email "${emailArg}" not found.`);
      process.exit(1);
    }

    let roles = Array.isArray(user.role) ? [...user.role] : [user.role || "tenant"];

    if (action === "promote") {
      if (!roles.includes("admin")) {
        roles.push("admin");
      }
      user.role = roles;
      await user.save();
      console.log(`Successfully promoted ${user.email} (${user.name}) to ADMIN. Current roles:`, user.role);
    } else if (action === "demote") {
      user.role = roles.filter((r) => r !== "admin");
      if (user.role.length === 0) user.role = ["tenant"];
      await user.save();
      console.log(`Demoted ${user.email} from admin. Current roles:`, user.role);
    }

    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
}

main();


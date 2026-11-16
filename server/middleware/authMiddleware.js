const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      // Get token from header
      token = req.headers.authorization.split(" ")[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Get user from DB, exclude password
      req.user = await User.findById(decoded.id).select("-password");

      if (!req.user) {
        return res.status(401).json({ message: "Not authorized, user not found" });
      }

      if (req.user.isActive === false) {
        return res.status(403).json({
          message: "Account has been suspended. Please contact support.",
        });
      }

      // Automatically promote any user who has listed any property to landlord everywhere
      if (!req.user.role.includes("landlord")) {
        const Property = require("../models/Property");
        const hasListedProperty = await Property.exists({ owner: req.user._id });
        if (hasListedProperty) {
          req.user.role.push("landlord");
          User.findByIdAndUpdate(req.user._id, { $addToSet: { role: "landlord" } }).catch(() => {});
        }
      }

      return next();
    } catch (error) {
      console.error("Auth error:", error.message);
      return res.status(401).json({ message: "Not authorized, token failed" });
    }
  }

  if (!token) {
    return res.status(401).json({ message: "Not authorized, no token" });
  }
};

module.exports = { protect };

const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");

const protectAdmin = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const admin = await Admin.findById(decoded.id).select("-password");

      if (!admin) {
        return res.status(401).json({
          message: "Not authorized, administrator account not found",
        });
      }

      if (admin.isActive === false) {
        return res.status(403).json({
          message: "Administrator account is suspended",
        });
      }

      req.admin = admin;
      req.user = admin;
      return next();
    } catch (error) {
      console.error("Admin auth error:", error);
      return res.status(401).json({
        message: "Not authorized as administrator, token failed",
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      message: "Not authorized, no administrator token provided",
    });
  }
};

module.exports = { protectAdmin };

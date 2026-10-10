const adminOnly = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: "Not authorized, user not authenticated" });
  }

  const roles = Array.isArray(req.user.role) ? req.user.role : [req.user.role];
  if (!roles.includes("admin")) {
    return res.status(403).json({
      message: "Access forbidden: Administrator privileges required",
    });
  }

  next();
};

module.exports = { adminOnly };


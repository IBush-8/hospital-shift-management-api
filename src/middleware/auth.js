const jwt = require("jsonwebtoken");
const User = require("../models/user");
const mongoose = require("mongoose");

const authMiddleware = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "No token" });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    const user = await User.findById(req.user.userId);

if (!user) {
  return res.status(401).json({ message: "User not found" });
}

if (!user.isActive) {
  return res.status(403).json({ message: "User is deactivated" });
}
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
};
module.exports = authMiddleware;

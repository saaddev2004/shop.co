const jwt = require("jsonwebtoken");
const User = require("../models/User.model");

async function sessionUser(token) {
  if (!token) return null;
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return null;
  }
  const user = await User.findById(decoded.id).select("+sessionVersion");
  if (!user || (decoded.sessionVersion ?? 0) !== (user.sessionVersion ?? 0)) return null;
  return user;
}

const protect = async (req, res, next) => {
  req.user = await sessionUser(req.cookies.token);
  if (!req.user) return res.status(401).json({ message: "Please sign in again." });
  next();
};

module.exports = { protect, sessionUser };

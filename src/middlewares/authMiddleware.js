// Verify a bearer token and hydrate authorization data from the current account.
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const authMiddleware = async (req, res, next) => {
  const header = req.headers.authorization || "";
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    return res.status(401).json({ message: "Authorization bearer token required" });
  }

  let decoded;
  try {
    decoded = jwt.verify(match[1].trim(), process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  try {
    const account = await User.findById(decoded.id).select("role isBanned");
    if (!account) {
      return res.status(401).json({ message: "Account no longer exists" });
    }
    if (account.isBanned) {
      return res.status(403).json({ message: "This account has been suspended" });
    }

    // Do not trust a possibly stale role embedded in a long-lived JWT.
    req.user = { id: String(account._id), role: account.role };
    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = authMiddleware;

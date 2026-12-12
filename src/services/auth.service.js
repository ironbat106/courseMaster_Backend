// Authentication and account lifecycle operations.
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const User = require("../models/User");
const generateToken = require("../utils/generateToken");
const { sendWelcomeEmail } = require("./email.service");

const matchesSecret = (candidate, configured) => {
  if (!candidate || !configured) return false;
  const candidateBuffer = Buffer.from(candidate);
  const configuredBuffer = Buffer.from(configured);
  return candidateBuffer.length === configuredBuffer.length &&
    crypto.timingSafeEqual(candidateBuffer, configuredBuffer);
};

const register = async ({ name, email, password, adminKey }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const exists = await User.findOne({ email: normalizedEmail });
  if (exists) throw new Error("Email already registered");

  // Public registration always creates a student. Admin elevation is possible
  // only through a server-side secret and is never accepted from a role field.
  let role = "student";
  if (adminKey) {
    if (!matchesSecret(adminKey, process.env.ADMIN_REGISTRATION_KEY)) {
      throw new Error("Invalid admin registration key");
    }
    role = "admin";
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    role,
  });

  const token = generateToken({ id: user._id, role: user.role });
  sendWelcomeEmail(user.email, user.name).catch((err) => {
    console.error("Welcome email failed:", err.message);
  });

  return {
    token,
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  };
};

const login = async ({ email, password }) => {
  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new Error("Invalid email or password");
  }
  if (user.isBanned) {
    throw new Error("This account has been suspended");
  }

  const token = generateToken({ id: user._id, role: user.role });
  return {
    token,
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  };
};

const getMe = async (userId) => {
  const user = await User.findById(userId).select("-passwordHash");
  if (!user) throw new Error("User not found");
  if (user.isBanned) throw new Error("This account has been suspended");
  return user;
};

module.exports = { register, login, getMe };

// Request schemas for account registration and login.
const { z } = require("zod");

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must contain at least 2 characters"),
  email: z.string().trim().email("Enter a valid email address").transform((value) => value.toLowerCase()),
  password: z.string().min(6, "Password must contain at least 6 characters"),
  adminKey: z.string().trim().optional(),
});

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").transform((value) => value.toLowerCase()),
  password: z.string().min(6, "Password must contain at least 6 characters"),
});

module.exports = { registerSchema, loginSchema };

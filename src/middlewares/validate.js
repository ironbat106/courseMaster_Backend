// Validate request bodies and return structured Zod issue details.
const validate = (schema) => (req, res, next) => {
  try {
    req.body = schema.parse(req.body);
    return next();
  } catch (error) {
    const issues = error.issues || error.errors || [];
    return res.status(400).json({
      message: "Validation error",
      errors: issues.map((issue) => ({
        field: issue.path?.join(".") || "body",
        message: issue.message,
      })),
    });
  }
};

module.exports = validate;

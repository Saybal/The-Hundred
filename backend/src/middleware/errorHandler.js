const { ValidationError, UniqueConstraintError } = require("sequelize");

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof UniqueConstraintError) {
    return res.status(409).json({
      message: "Duplicate value.",
      errors: err.errors?.map((e) => ({ field: e.path, message: e.message })),
    });
  }
  if (err instanceof ValidationError) {
    return res.status(400).json({
      message: "Validation failed.",
      errors: err.errors?.map((e) => ({ field: e.path, message: e.message })),
    });
  }
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ message: err.message || "Internal server error." });
}

module.exports = errorHandler;

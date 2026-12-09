/** 404 for unknown /api routes. */
export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

/**
 * Central error handler - every error becomes { message, errors? } JSON,
 * which the React client shows in its ErrorMessage / toast components.
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  let status = err.statusCode || 500;
  let message = err.message || "Server error";
  let errors;

  // Mongoose schema validation -> 400 with a message per field
  if (err.name === "ValidationError") {
    status = 400;
    errors = Object.fromEntries(Object.entries(err.errors).map(([field, e]) => [field, e.message]));
    message = Object.values(errors)[0] || "Validation failed";
  }

  // Duplicate unique key (e.g. email or licence number already used)
  if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyValue || {})[0] || "field";
    message = field === "email"
      ? "This email is already registered. Please login."
      : `This ${field} is already registered.`;
    errors = { [field]: message };
  }

  if (err.name === "CastError") {
    status = 400;
    message = "Invalid id";
  }

  if (err.name === "MulterError") {
    status = 400;
    message = err.code === "LIMIT_FILE_SIZE" ? "Image must be smaller than 2 MB" : err.message;
  }

  if (status === 500) console.error(err);

  res.status(status).json({ message, ...(errors && { errors }) });
}

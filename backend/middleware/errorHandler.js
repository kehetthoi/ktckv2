export const notFoundHandler = (req, res) => {
  res.status(404).json({ message: "Route not found" });
};

export const errorHandler = (error, req, res, next) => {
  console.error(`${req.method} ${req.originalUrl}`, error);

  if (res.headersSent) {
    return next(error);
  }

  if (error.status) {
    return res.status(error.status).json({ message: error.message });
  }

  if (error.name === "ValidationError") {
    return res.status(400).json({
      message: Object.values(error.errors)
        .map(({ message }) => message)
        .join(", "),
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({ message: `Invalid ${error.path}` });
  }

  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || error.keyValue || {})[0];
    return res.status(409).json({
      message: field ? `${field} already exists` : "Resource already exists",
    });
  }

  return res.status(500).json({ message: "Internal server error" });
};

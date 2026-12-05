exports.errorHandler = (error, _req, res, next) => {
  if (res.headersSent) return next(error);
  const status = error.status || error.statusCode ||
    (["ValidationError", "CastError", "MulterError"].includes(error.name) ? 400 : 500);
  if (status >= 500) console.error(error);
  return res.status(status).json({ message: status >= 500 ? "Server error. Please try again." : error.message });
};

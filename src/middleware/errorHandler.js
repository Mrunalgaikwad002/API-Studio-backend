function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const statusCode =
    err.statusCode || err.status || (err.name === "AbortError" ? 504 : 500);
  return res.status(statusCode).json({
    message: err.message ?? "Unexpected server error",
    ...(err.issues ? { issues: err.issues } : {}),
  });
}

module.exports = { errorHandler };


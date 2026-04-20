function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";

  if (err.name === "ValidationError") {
    statusCode = 400;
  }

  if (err.name === "CastError") {
    statusCode = 400;
    message = "Bad Request";
  }

  if (err.code === 23505) {
    statusCode = 400;
    message = "Resource already exists";
  }

  if (err.code === 11000) {
    statusCode = 400;
    message = "Resource already exists";
  }

  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Unauthorized";
  }

  const knownStatusCodes = [400, 401, 403, 404, 500];
  if (!knownStatusCodes.includes(statusCode)) {
    statusCode = 500;
    message = "Internal Server Error";
  }

  res.status(statusCode).json({
    success: false,
    message
  });
}

module.exports = errorHandler;

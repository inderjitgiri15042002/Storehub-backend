const ApiError = require("../utils/ApiError");

const notFound = (req, res, next) => {
  next(new ApiError(404, `Route Not Found: ${req.originalUrl}`));
};

const errorHandler = (err, req, res, next) => {
  const statuscode = err.statusCode || 5000;

  res.status(statuscode).json({
    message: err.message,
  });
};

module.exports = { notFound, errorHandler };

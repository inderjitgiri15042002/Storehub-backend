const jwt = require("jsonwebtoken");
const ApiError = require("../utils/ApiError");

const protect = (req, res, next) => {
  try {
    const token = req?.cookies?.token;

    if (!token) {
      return next(new ApiError(401, "Unauthorized: Please login first"));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return next(new ApiError(401, "Invalid or expired token"));
  }
};

module.exports = { protect };

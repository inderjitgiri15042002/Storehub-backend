const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/auth.middleware");

const {
  createPayment,
  verifyPayment,
} = require("../controllers/payment.controller");

// Create Razorpay order
router.post("/create", protect, createPayment);

// Verify payment
router.post("/verify", protect, verifyPayment);

module.exports = router;

const crypto = require("crypto");
const mongoose = require("mongoose");
const razorpay = require("../config/razorpay");
const Order = require("../models/order.model");
const ApiError = require("../utils/ApiError");

const createPayment = async (req, res, next) => {
  try {
    const { orderId } = req.body;

    if (!mongoose.isValidObjectId(orderId)) {
      return next(new ApiError(400, "Invalid order ID"));
    }

    const order = await Order.findOne({ _id: orderId, user: req.user._id });

    if (!order) {
      return next(new ApiError(404, "Order not found"));
    }

    if (order.paymentStatus === "paid") {
      return next(new ApiError(400, "Order already paid"));
    }

    if (order.status === "cancelled" || order.status === "delivered") {
      return next(new ApiError(400, "This order cannot be paid"));
    }

    const amount = Math.round(order.totalPrice * 100);
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      return next(new ApiError(400, "Invalid order amount"));
    }

    const razorpayOrder = await razorpay.orders.create({
      amount,
      currency: "INR",
      receipt: order._id.toString(),
    });

    order.razorpayOrderId = razorpayOrder.id;
    await order.save();

    res.status(201).json({
      success: true,
      message: "Payment order created successfully",
      key: process.env.RAZORPAY_KEY_ID,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      orderId: order._id,
    });
  } catch (err) {
    next(err);
  }
};

const verifyPayment = async (req, res, next) => {
  try {
    const { orderId, razorpay_payment_id, razorpay_signature } = req.body;

    if (
      !mongoose.isValidObjectId(orderId) ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return next(new ApiError(400, "Missing payment details"));
    }

    const order = await Order.findOne({ _id: orderId, user: req.user._id });
    if (!order) {
      return next(new ApiError(404, "Order not found"));
    }

    if (order.paymentStatus === "paid") {
      return next(new ApiError(400, "Order already paid"));
    }

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(order.razorpayOrderId + "|" + razorpay_payment_id)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return next(new ApiError(400, "Payment verification failed"));
    }

    order.paymentStatus = "paid";
    order.status = "paid";
    await order.save();

    res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      paymentStatus: order.paymentStatus,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { createPayment, verifyPayment };

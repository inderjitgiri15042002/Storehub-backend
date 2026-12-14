const Razorpay = require("../config/razorpay");
const Order = require("../models/order.model");
const crypto = require("crypto");

// CREATE RAZORPAY ORDER
const createPayment = async (req, res, next) => {
  try {
    const { orderId } = req.body;
    const userId = req.user._id;

    // Find order belonging to logged-in user
    const order = await Order.findOne({
      _id: orderId,
      user: userId,
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    if (order.paymentStatus === "paid") {
      return res.status(400).json({
        message: "Order is already paid",
      });
    }

    // Amount must come from database
    const amount = Math.round(Number(order.totalAmount) * 100);

    if (!Number.isSafeInteger(amount) || amount <= 0) {
      return res.status(400).json({
        message: "Invalid order amount",
      });
    }

    // Create Razorpay order
    const razorpayOrder = await Razorpay.orders.create({
      amount,
      currency: "INR",
      receipt: order._id.toString(),
    });

    // Save Razorpay order ID in MongoDB
    order.razorpayOrderId = razorpayOrder.id;
    order.paymentStatus = "pending";

    await order.save();

    return res.status(201).json({
      success: true,
      message: "Payment order created successfully",
      key: process.env.RAZORPAY_KEY_ID,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      orderId: order._id,
    });
  } catch (error) {
    next(error);
  }
};

// VERIFY RAZORPAY PAYMENT
const verifyPayment = async (req, res, next) => {
  try {
    const {
      orderId,
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
    } = req.body;

    const userId = req.user._id;

    // Find user's order
    const order = await Order.findOne({
      _id: orderId,
      user: userId,
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    if (order.paymentStatus === "paid") {
      return res.status(400).json({
        message: "Order is already paid",
      });
    }

    // Ensure Razorpay order belongs to this database order
    if (!order.razorpayOrderId || order.razorpayOrderId !== razorpay_order_id) {
      return res.status(400).json({
        message: "Invalid Razorpay order",
      });
    }

    // Generate expected signature
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${order.razorpayOrderId}|${razorpay_payment_id}`)
      .digest("hex");

    // Compare signatures safely
    const expectedBuffer = Buffer.from(expectedSignature, "hex");

    const receivedBuffer = Buffer.from(razorpay_signature, "hex");

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      return res.status(400).json({
        message: "Payment signature verification failed",
      });
    }

    // Fetch actual payment from Razorpay
    const payment = await Razorpay.payments.fetch(razorpay_payment_id);

    // Verify payment belongs to the expected order
    const expectedAmount = Math.round(Number(order.totalAmount) * 100);

    if (
      payment.order_id !== order.razorpayOrderId ||
      payment.amount !== expectedAmount ||
      payment.currency !== "INR"
    ) {
      return res.status(400).json({
        message: "Payment details do not match",
      });
    }

    // Only mark paid when payment is captured
    if (payment.status !== "captured") {
      return res.status(400).json({
        message: "Payment is not captured yet",
      });
    }

    order.paymentStatus = "paid";

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      paymentStatus: order.paymentStatus,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createPayment,
  verifyPayment,
};

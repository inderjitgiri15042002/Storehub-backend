const express = require("express");
const router = express.Router();

const { createOrder, getMyOrders } = require("../controllers/order.controller");
const { protect } = require("../middleware/auth.middleware");

router.post("/", protect, createOrder);
router.get("/me", protect, getMyOrders);

module.exports = router;

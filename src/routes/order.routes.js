const express = require("express");
const router = express.Router();

const {
  createOrder,
  getMyOrders,
  getAllOrders,
} = require("../controllers/order.controller");
const { protect } = require("../middleware/auth.middleware");
const { authorize } = require("../middleware/role.middleware");

router.post("/", protect, createOrder);
router.get("/me", protect, getMyOrders);
router.get("/", protect, authorize("admin"), getAllOrders);

module.exports = router;

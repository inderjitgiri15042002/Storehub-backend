const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/auth.middleware");

const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
} = require("../controllers/cart.controller");

router.get("/", protect, getCart);
router.post("/", protect, addToCart);

router.put("/:productId", protect, updateCartItem);
router.delete("/:productId", protect, removeFromCart);

module.exports = router;

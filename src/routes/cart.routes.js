const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/auth.middleware");

const { getCart, addToCart } = require("../controllers/cart.controller");

router.get("/", protect, getCart);
router.post("/", protect, addToCart);

module.exports = router;

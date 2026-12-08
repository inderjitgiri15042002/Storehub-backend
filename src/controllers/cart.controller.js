const Cart = require("../models/cart.model");
const Product = require("../models/product.model");

async function addToCart(req, res) {
  try {
    const productId = req.body.productId;
    const quantity = Number(req.body.quantity);
    const userId = req.user._id;

    // Validate request
    if (!productId || !Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Valid productId and quantity are required",
      });
    }

    // Find product
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product Not Found",
      });
    }

    // Find cart
    let cart = await Cart.findOne({ user: userId });

    // Create cart if it doesn't exist
    if (!cart) {
      cart = await Cart.create({
        user: userId,
        items: [
          {
            product: productId,
            quantity,
          },
        ],
      });
    } else {
      // Find existing product
      const existingItem = cart.items.find(
        (item) => item.product.toString() === productId,
      );

      // Check stock
      const totalQuantity = existingItem
        ? existingItem.quantity + quantity
        : quantity;

      if (totalQuantity > product.stock) {
        return res.status(400).json({
          success: false,
          message: "Requested quantity exceeds available stock",
        });
      }

      // Increase quantity if product exists
      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        // Add new product
        cart.items.push({
          product: productId,
          quantity,
        });
      }

      await cart.save();
    }

    // Populate product details
    await cart.populate("items.product", "name price images");

    return res.status(201).json({
      success: true,
      message: "Product added to cart successfully",
      cart,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
}

async function getCart(req, res) {
  try {
    const allCartProducts = await Cart.findOne({ user: req.user._id }).populate(
      "items.product",
      "name price images",
    );

    if (!allCartProducts) {
      return res.status(200).json({
        success: true,
        message: "Cart is empty",
        items: [],
      });
    }

    return res.status(200).json({
      success: true,
      message: "Cart data fetched successfully",
      cart: allCartProducts,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
}

module.exports = { getCart, addToCart };

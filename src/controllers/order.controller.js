const Order = require("../models/order.model");
const Cart = require("../models/cart.model");
const Product = require("../models/product.model");

async function createOrder(req, res) {
  try {
    const { fullName, phone, address, city, pincode } = req.body;
    const userId = req.user._id;

    // 1. Validate shipping address
    if (!fullName || !phone || !address || !city || !pincode) {
      return res.status(400).json({
        success: false,
        message: "All fields required",
      });
    }

    // 2. Find user's cart
    const cart = await Cart.findOne({ user: userId }).populate(
      "items.product",
      "name price stock",
    );

    console.log(cart);

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty",
      });
    }

    let totalPrice = 0;
    const orderItems = [];

    // 3. Validate products and stock
    for (const item of cart.items) {
      console.log(item.product);
      const product = item.product;

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}`,
        });
      }

      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
      });

      // 5. Calculate total price
      totalPrice += product.price * item.quantity;
    }

    // 6. Reduce stock after validating all products
    for (const item of cart.items) {
      const product = await Product.findById(item.product._id);

      product.stock -= item.quantity;
      await product.save();
    }

    // 7. Create order
    const order = await Order.create({
      user: userId,
      items: orderItems,
      shippingAddress: {
        fullName,
        phone,
        address,
        city,
        pincode,
      },
      totalPrice,
    });

    // 8. Empty cart
    cart.items = [];
    await cart.save();

    // 9. Send response
    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
}

async function getMyOrders(req, res) {
  try {
    const userId = req.user._id;

    // Find all orders belonging to the logged-in user
    const orders = await Order.find({ user: userId });

    return res.status(200).json({
      success: true,
      message: "Orders fetched successfully",
      totalOrders: orders.length,
      orders,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      err: err.stack,
    });
  }
}

async function getAllOrders(req, res) {
  try {
    // Fetch all orders
    const orders = await Order.find({});

    return res.status(200).json({
      success: true,
      message: "All orders fetched successfully",
      totalOrders: orders.length,
      orders,
    });
  } catch (err) {
    console.error("Get All Orders Error:", err);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
}

async function updateOrderStatus(req, res) {
  try {
    const orderId = req.params.id;
    const { status } = req.body;

    const updatedOrder = await Order.findByIdAndUpdate(
      orderId,
      { $set: { status } },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedOrder) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      order: updatedOrder,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: err.message,
    });
  }
}
module.exports = { createOrder, getMyOrders, getAllOrders, updateOrderStatus };

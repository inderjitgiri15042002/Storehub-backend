const mongoose = require("mongoose");
const ApiError = require("../utils/ApiError");
const Product = require("../models/product.model");
const Category = require("../models/category.model");

async function getProducts(req, res, next) {
  try {
    const allProducts = await Product.find({});
    if (allProducts.length == 0) {
      return res.status(4004).json({
        success: true,
        message: "No Product Found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "fetch all the Product Data Successfully",
      allProducts,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
}

async function getProduct(req, res, next) {
  try {
    const id = req.params.id;
    console.log(req.params);
    const singleProduct = await Product.findById(id);
    if (!singleProduct) {
      return res.status(4004).json({
        success: true,
        message: "No Product Found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "fetch Product Data Successfully",
      singleProduct,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
}

async function createProduct(req, res, next) {
  try {
    const { name, description, price, stock, category, images } = req.body;

    if (
      !name ||
      !description ||
      price === undefined ||
      stock === undefined ||
      !category
    ) {
      return next(new ApiError(400, "All fields required"));
    }

    if (!mongoose.isValidObjectId(category)) {
      return next(new ApiError(400, "Invalid Category ID"));
    }

    const isCategoryExists = await Category.findById(category);

    if (!isCategoryExists) {
      return next(new ApiError(404, "Category not found"));
    }

    const newProduct = await Product.create({
      name,
      description,
      price,
      stock,
      category,
      images,
    });

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      product: newProduct,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: Object.values(error.errors).map((err) => err.message),
      });
    }

    return next(error);
  }
}

module.exports = { createProduct, getProducts, getProduct };

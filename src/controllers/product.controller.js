const mongoose = require("mongoose");
const ApiError = require("../utils/ApiError");
const Product = require("../models/product.model");
const Category = require("../models/category.model");

const uploadToCloudinary = require("../utils/uploadToCloudinary");

const createProduct = async (req, res, next) => {
  try {
    const { name, description, price, stock, category, images } = req.body;

    if (
      !name ||
      !description ||
      price === undefined ||
      stock === undefined ||
      !category
    ) {
      return next(new ApiError(400, "All fields are required"));
    }

    if (!mongoose.isValidObjectId(category)) {
      return next(new ApiError(400, "Invalid category ID"));
    }

    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return next(new ApiError(404, "Category not found"));
    }

    const product = await Product.create({
      name,
      description,
      price,
      stock,
      category,
      images,
    });

    res.status(201).json({ success: true, product });
  } catch (err) {
    next(err);
  }
};

const getProducts = async (req, res, next) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = {};

    if (req.query.search) {
      filter.name = { $regex: req.query.search, $options: "i" };
    }

    if (req.query.category) {
      filter.category = req.query.category;
    }

    if (req.query.minPrice) {
      filter.price = { $gte: Number(req.query.minPrice) };
    }

    if (req.query.maxPrice) {
      filter.price = { ...filter.price, $lte: Number(req.query.maxPrice) };
    }

    const sort = req.query.sort || "-createdAt";

    const products = await Product.find(filter)
      .populate("category", "name slug")
      .sort(sort)
      .skip(skip)
      .limit(limit);

    const total = await Product.countDocuments(filter);

    res.status(200).json({
      success: true,
      total,
      page,
      pages: Math.ceil(total / limit),
      products,
    });
  } catch (err) {
    next(err);
  }
};

const getProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return next(new ApiError(400, "Invalid product ID"));
    }

    const product = await Product.findById(id).populate(
      "category",
      "name slug",
    );
    if (!product) {
      return next(new ApiError(404, "Product not found"));
    }

    res.status(200).json({ success: true, product });
  } catch (err) {
    next(err);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (req.body.category) {
      const categoryExists = await Category.findById(req.body.category);
      if (!categoryExists) {
        return next(new ApiError(404, "Category not found"));
      }
    }

    const product = await Product.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return next(new ApiError(404, "Product not found"));
    }

    res.status(200).json({ success: true, product });
  } catch (err) {
    next(err);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    const product = await Product.findByIdAndDelete(id);
    if (!product) {
      return next(new ApiError(404, "Product not found"));
    }

    res.status(200).json({ success: true, message: "Product deleted" });
  } catch (err) {
    next(err);
  }
};

const uploadProductImage = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return next(new ApiError(404, "Product not found"));
    }

    if (!req.files || req.files.length === 0) {
      return next(new ApiError(400, "Please upload at least one image"));
    }

    const imageUrls = await Promise.all(
      req.files.map((file) => uploadToCloudinary(file.buffer)),
    );

    product.images.push(...imageUrls);

    await product.save();

    res.status(200).json({
      success: true,
      message: "Images uploaded successfully",
      product,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createProduct,
  getProducts,
  getProduct,
  updateProduct,
  deleteProduct,
  uploadProductImage,
};

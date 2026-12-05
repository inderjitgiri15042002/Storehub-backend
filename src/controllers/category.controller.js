const Category = require("../models/category.model");
const ApiError = require("../utils/ApiError");

async function getCategories(req, res, next) {
  try {
    const allCategories = await Category.find({}).sort({ createdAt: -1 });

    if (allCategories.length === 0) {
      return next(new ApiError(404, "No Category Found"));
    }

    return res.status(200).json({
      success: true,
      count: allCategories.length,
      message: "All Categories Fetched Successfully",
      categories: allCategories,
    });
  } catch (err) {
    console.log(err);
    return next(new ApiError(500, "Internal Server Error"));
  }
}

async function createCategory(req, res, next) {
  try {
    console.log(req.body);
    const { name } = req.body;

    if (!name) {
      return next(new ApiError(400, "Name is required"));
    }

    const slug = name.replaceAll(" ", "-").toLowerCase();

    const category = await Category.create({
      name,
      slug,
    });

    return res.status(201).json({
      success: true,
      message: "Category created successfully",
      category,
    });
  } catch (err) {
    next(err);
  }
}

async function updateCategory(req, res, next) {
  try {
    const { id } = req.params;

    const updatedCategory = await Category.findByIdAndUpdate(
      id,
      {
        name: "LUFFY SHIRT",
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedCategory) {
      return next(new ApiError(404, "Category Not Found"));
    }

    return res.status(200).json({
      success: true,
      message: "Category Updated Successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
}

async function deleteCategory(req, res, next) {
  try {
    const { id } = req.params;

    const deleteCategory = await Category.findByIdAndDelete(id);

    if (!deleteCategory) {
      return next(new ApiError(404, "Category Not Found"));
    }

    return res.status(200).json({
      success: true,
      message: "Category deleted Successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
}

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};

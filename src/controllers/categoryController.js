const Category = require("../models/Category");
const Task = require("../models/Task");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

const createCategory = asyncHandler(async (req, res) => {
  const category = await Category.create({
    name: req.body.name,
    createdBy: String(req.user.id)
  });

  res.status(201).json({
    success: true,
    data: category
  });
});

const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ createdBy: String(req.user.id) }).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: categories
  });
});

const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    throw new AppError("Category not found", 404);
  }

  if (category.createdBy !== String(req.user.id)) {
    throw new AppError("Forbidden", 403);
  }

  category.name = req.body.name;
  await category.save();

  res.status(200).json({
    success: true,
    data: category
  });
});

const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    throw new AppError("Category not found", 404);
  }

  if (category.createdBy !== String(req.user.id)) {
    throw new AppError("Forbidden", 403);
  }

  await Task.updateMany(
    { category: category._id, userId: String(req.user.id) },
    { $unset: { category: "" } }
  );

  await Category.deleteOne({ _id: category._id });

  res.status(200).json({
    success: true,
    message: "Category deleted successfully"
  });
});

module.exports = {
  createCategory,
  getCategories,
  updateCategory,
  deleteCategory
};
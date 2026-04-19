const Task = require("../models/Task");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

const createTask = asyncHandler(async (req, res) => {
  const task = await Task.create({
    ...req.body,
    userId: String(req.user.id)
  });

  res.status(201).json({
    success: true,
    data: task
  });
});

const getTasks = asyncHandler(async (req, res) => {
  const tasks = await Task.find({ userId: String(req.user.id) }).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: tasks
  });
});

const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    throw new AppError("Task not found", 404);
  }

  if (task.userId !== String(req.user.id)) {
    throw new AppError("Forbidden", 403);
  }

  res.status(200).json({
    success: true,
    data: task
  });
});

const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    throw new AppError("Task not found", 404);
  }

  if (task.userId !== String(req.user.id)) {
    throw new AppError("Forbidden", 403);
  }

  Object.assign(task, req.body);
  await task.save();

  res.status(200).json({
    success: true,
    data: task
  });
});

const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    throw new AppError("Task not found", 404);
  }

  if (task.userId !== String(req.user.id)) {
    throw new AppError("Forbidden", 403);
  }

  await Task.deleteOne({ _id: task._id });

  res.status(200).json({
    success: true,
    message: "Task deleted successfully"
  });
});

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask
};

const Task = require("../models/Task");
const Category = require("../models/Category");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { scheduleTaskReminder, cancelTaskReminder } = require("../services/reminderService");
const { sendTaskCompletionWebhook } = require("../services/webhookService");

function normalizeTaskPayload(payload) {
  const normalizedPayload = { ...payload };

  if (
    Object.prototype.hasOwnProperty.call(normalizedPayload, "due_date") &&
    !Object.prototype.hasOwnProperty.call(normalizedPayload, "dueDate")
  ) {
    normalizedPayload.dueDate = normalizedPayload.due_date;
  }

  delete normalizedPayload.due_date;

  if (Object.prototype.hasOwnProperty.call(normalizedPayload, "tags") && Array.isArray(normalizedPayload.tags)) {
    normalizedPayload.tags = normalizedPayload.tags
      .map((tag) => (typeof tag === "string" ? tag.trim() : tag))
      .filter(Boolean);
  }

  if (Object.prototype.hasOwnProperty.call(normalizedPayload, "category") && normalizedPayload.category === "") {
    normalizedPayload.category = null;
  }

  return normalizedPayload;
}

async function ensureCategoryBelongsToUser(categoryId, userId) {
  if (!categoryId) {
    return null;
  }

  const category = await Category.findById(categoryId);

  if (!category) {
    throw new AppError("Category not found", 404);
  }

  if (category.createdBy !== String(userId)) {
    throw new AppError("Forbidden", 403);
  }

  return category;
}

const createTask = asyncHandler(async (req, res) => {
  const taskPayload = normalizeTaskPayload(req.body);

  if (taskPayload.category) {
    await ensureCategoryBelongsToUser(taskPayload.category, req.user.id);
  }

  const task = await Task.create({
    ...taskPayload,
    userId: String(req.user.id)
  });

  scheduleTaskReminder(task);

  res.status(201).json({
    success: true,
    data: task
  });
});

const getTasks = asyncHandler(async (req, res) => {
  const query = { userId: String(req.user.id) };

  if (req.query.category) {
    query.category = req.query.category;
  }

  if (req.query.tags) {
    const tags = req.query.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    if (tags.length > 0) {
      query.tags = { $in: tags };
    }
  }

  const tasks = await Task.find(query).sort({ createdAt: -1 });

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

  const previousStatus = task.status;
  const taskPayload = normalizeTaskPayload(req.body);

  if (Object.prototype.hasOwnProperty.call(taskPayload, "category") && taskPayload.category) {
    await ensureCategoryBelongsToUser(taskPayload.category, req.user.id);
  }

  Object.assign(task, taskPayload);
  await task.save();

  if (task.status === "completed") {
    cancelTaskReminder(task._id.toString());

    if (previousStatus !== "completed") {
      await sendTaskCompletionWebhook(task);
    }
  } else {
    scheduleTaskReminder(task);
  }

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

  cancelTaskReminder(task._id.toString());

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

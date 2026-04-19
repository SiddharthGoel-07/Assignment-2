const express = require("express");
const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask
} = require("../controllers/taskController");
const protect = require("../middleware/protect");
const validate = require("../middleware/validate");
const { taskCreateSchema, taskUpdateSchema } = require("../validators/taskValidators");

const router = express.Router();

router.use(protect);

router.post("/", validate(taskCreateSchema), createTask);
router.get("/", getTasks);
router.get("/:id", getTaskById);
router.patch("/:id", validate(taskUpdateSchema), updateTask);
router.delete("/:id", deleteTask);

module.exports = router;

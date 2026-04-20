const express = require("express");
const {
  createCategory,
  getCategories,
  updateCategory,
  deleteCategory
} = require("../controllers/categoryController");
const protect = require("../middleware/protect");
const validate = require("../middleware/validate");
const {
  categoryCreateSchema,
  categoryUpdateSchema
} = require("../validators/categoryValidators");

const router = express.Router();

router.use(protect);

router.post("/", validate(categoryCreateSchema), createCategory);
router.get("/", getCategories);
router.patch("/:id", validate(categoryUpdateSchema), updateCategory);
router.delete("/:id", deleteCategory);

module.exports = router;
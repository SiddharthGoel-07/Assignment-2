const Joi = require("joi");

const taskCreateSchema = Joi.object({
  title: Joi.string().trim().required().messages({
    "any.required": "Title is required"
  }),
  description: Joi.string().allow(""),
  dueDate: Joi.date().iso(),
  due_date: Joi.date().iso(),
  category: Joi.alternatives().try(Joi.string().hex().length(24), Joi.valid(null), Joi.valid("")),
  tags: Joi.array().items(Joi.string().trim().min(1)),
  status: Joi.string().valid("pending", "completed")
});

const taskUpdateSchema = Joi.object({
  title: Joi.string().trim(),
  description: Joi.string().allow(""),
  dueDate: Joi.date().iso(),
  due_date: Joi.date().iso(),
  category: Joi.alternatives().try(Joi.string().hex().length(24), Joi.valid(null), Joi.valid("")),
  tags: Joi.array().items(Joi.string().trim().min(1)),
  status: Joi.string().valid("pending", "completed")
})
  .min(1)
  .messages({
    "object.min": "At least one field is required for update"
  });

module.exports = {
  taskCreateSchema,
  taskUpdateSchema
};

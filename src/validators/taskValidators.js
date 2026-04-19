const Joi = require("joi");

const taskCreateSchema = Joi.object({
  title: Joi.string().trim().required().messages({
    "any.required": "Title is required"
  }),
  description: Joi.string().allow(""),
  dueDate: Joi.date().iso(),
  status: Joi.string().valid("pending", "completed")
});

const taskUpdateSchema = Joi.object({
  title: Joi.string().trim(),
  description: Joi.string().allow(""),
  dueDate: Joi.date().iso(),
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

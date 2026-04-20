const Joi = require("joi");

const categoryCreateSchema = Joi.object({
  name: Joi.string().trim().min(1).required().messages({
    "any.required": "Category name is required"
  })
});

const categoryUpdateSchema = Joi.object({
  name: Joi.string().trim().min(1)
})
  .min(1)
  .messages({
    "object.min": "At least one field is required for update"
  });

module.exports = {
  categoryCreateSchema,
  categoryUpdateSchema
};
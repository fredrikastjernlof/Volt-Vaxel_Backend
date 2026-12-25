const Joi = require('joi');

// Protocol steps validation schema
const stepsSchema = Joi.array()
    .items(
        Joi.object({
            description: Joi.string().trim().required(),
        })
    )
    .min(1);
    
// Create protocol template validation schema
const createProtocolTemplateSchema = Joi.object({
    name: Joi.string().trim().required(),
    description: Joi.string().trim().optional(),
    component: Joi.string().trim().required(),
    steps: stepsSchema.required(),
});

// Update protocol template validation schema
const updateProtocolTemplateSchema = Joi.object({
    name: Joi.string().trim().optional(),
    description: Joi.string().trim().optional(),
    component: Joi.string().trim().optional(),
    steps: stepsSchema.optional(),
}).or('name', 'description', 'component', 'steps');

// Update protocol template status validation schema
const updateProtocolTemplateStatusSchema = Joi.object({
    isActive: Joi.boolean().required(),
});

// Export the validation schemas
module.exports = {
    createProtocolTemplateSchema,
    updateProtocolTemplateSchema,
    updateProtocolTemplateStatusSchema,
};
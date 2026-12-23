const Joi = require('joi');
const { categories, locations, withdrawalClasses } = require('../config/productsConstants');

// Create product validation schema
const createProductSchema = Joi.object({
    articleNumber: Joi.string().trim().required(),
    name: Joi.string().trim().required(),
    description: Joi.string().trim().optional(),
    imageUrl: Joi.string().trim().optional(),
    category: Joi.string().trim().valid(...categories).required(),
    location: Joi.string().trim().valid(...locations).required(),
    targetQuantity: Joi.number().integer().min(0).required(),
    withdrawalClass: Joi.string().trim().valid(...withdrawalClasses).required(),
    unitPrice: Joi.number().precision(2).min(0).required(),
});

// Update product validation schema
const updateProductSchema = Joi.object({
    articleNumber: Joi.string().trim().optional(),
    name: Joi.string().trim().optional(),
    description: Joi.string().trim().optional(),
    imageUrl: Joi.string().trim().optional(),
    category: Joi.string().trim().valid(...categories).optional(),
    location: Joi.string().trim().valid(...locations).optional(),
    targetQuantity: Joi.number().integer().min(0).optional(),
    withdrawalClass: Joi.string().trim().valid(...withdrawalClasses).optional(),
    unitPrice: Joi.number().precision(2).min(0).optional(),
}).or(
    'articleNumber',
    'name',
    'description',
    'imageUrl',
    'category',
    'location',
    'targetQuantity',
    'withdrawalClass',
    'unitPrice'
);

// Update product status validation schema
const updateProductStatusSchema = Joi.object({
    isActive: Joi.boolean().required(),
});

// Export the validation schemas
module.exports = {
    createProductSchema,
    updateProductSchema,
    updateProductStatusSchema,
};
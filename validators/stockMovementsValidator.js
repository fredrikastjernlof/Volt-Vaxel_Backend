const Joi = require('joi');

const objectId = Joi.string().hex().length(24);

// Direct withdrawal
const directWithdrawalSchema = Joi.object({
    productId: objectId.required(),
    workOrderId: objectId.required(),
    quantity: Joi.number().integer().min(1).required(),
    note: Joi.string().trim().allow('').optional(),
});

// Stock delivery
const stockDeliverySchema = Joi.object({
    productId: objectId.required(),
    quantity: Joi.number().integer().min(1).required(),
    note: Joi.string().trim().allow('').optional(),
});

// Stock return
const stockReturnSchema = Joi.object({
    productId: objectId.required(),
    workOrderId: objectId.required(),
    quantity: Joi.number().integer().min(1).required(),
    note: Joi.string().trim().allow('').optional(),
});

// Stock adjustment
const stockAdjustmentSchema = Joi.object({
    productId: objectId.required(),
    direction: Joi.string().valid('increase', 'decrease').required(),
    quantity: Joi.number().integer().min(1).required(),
    note: Joi.string().trim().required(),
});

module.exports = {
    directWithdrawalSchema,
    stockDeliverySchema,
    stockReturnSchema,
    stockAdjustmentSchema,
};
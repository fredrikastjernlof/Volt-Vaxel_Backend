const Joi = require('joi');

const objectId = Joi.string().hex().length(24);

// Create material request
const createMaterialRequestSchema = Joi.object({
    workOrderId: objectId.required(),
    productId: objectId.required(),
    quantity: Joi.number().integer().min(1).required(),
    note: Joi.string().trim().allow('').optional(),
});

// Approve or reject material request
const updateApprovalStatusSchema = Joi.object({
    approvalStatus: Joi.string()
        .valid('approved', 'rejected')
        .required(),
});

// Update delivery status
const updateDeliveryStatusSchema = Joi.object({
    deliveryStatus: Joi.string()
        .valid('backordered', 'onTheWay', 'delivered')
        .required(),
    estimatedDeliveryDate: Joi.date().iso().when('deliveryStatus', {
        is: 'backordered',
        then: Joi.required(),
        otherwise: Joi.forbidden(),
    }),
});

module.exports = {
    createMaterialRequestSchema,
    updateApprovalStatusSchema,
    updateDeliveryStatusSchema,
};
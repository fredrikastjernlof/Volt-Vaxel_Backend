const Joi = require('joi');

const objectId = Joi.string().hex().length(24);

// Validate new work orders
const createWorkOrderSchema = Joi.object({
    faultReportId: objectId.required(),
    description: Joi.string().trim().required(),
    track: Joi.number().integer().valid(1, 2, 3).required(),
    responsibleWorker: objectId.required(),
    assignedWorkers: Joi.array().items(objectId).unique().optional(),
    protocolTemplateId: objectId.required(),
    estimatedHours: Joi.number().min(0).required(),
    hourlyRate: Joi.number().min(0).precision(2).required(),
});

// Validate work order updates
const updateWorkOrderSchema = Joi.object({
    description: Joi.string().trim().optional(),
    track: Joi.number().integer().valid(1, 2, 3).optional(),
    estimatedHours: Joi.number().min(0).optional(),
    hourlyRate: Joi.number().min(0).precision(2).optional(),
}).or('description', 'track', 'estimatedHours', 'hourlyRate');

// Validate status updates
const updateWorkOrderStatusSchema = Joi.object({
    status: Joi.string().valid(
        'inProgress',
        'reportedComplete',
        'completed',
        'returned'
    ).required(),
});

// Validate worker assignment
const assignWorkerSchema = Joi.object({
    userId: objectId.required(),
});

// Validate protocol step signing
const signProtocolStepSchema = Joi.object({
    comment: Joi.string().trim().allow('').optional(),
});

// Validate responsible worker change
const changeResponsibleWorkerSchema = Joi.object({
    userId: objectId.required(),
});

module.exports = {
    createWorkOrderSchema,
    updateWorkOrderSchema,
    updateWorkOrderStatusSchema,
    assignWorkerSchema,
    signProtocolStepSchema,
    changeResponsibleWorkerSchema,
};
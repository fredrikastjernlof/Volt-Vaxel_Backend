const Joi = require('joi');

// Validate new fault reports
const createFaultReportSchema = Joi.object({
    locomotiveNumber: Joi.string().trim().required(),
    title: Joi.string().trim().required(),
    description: Joi.string().trim().required(),
});

// Validate fault report status updates
const updateFaultReportStatusSchema = Joi.object({
    status: Joi.string().valid(
        'underReview',
        'planned',
        'completed',
        'rejected'
    ).required(),
});

module.exports = {
    createFaultReportSchema,
    updateFaultReportStatusSchema,
};
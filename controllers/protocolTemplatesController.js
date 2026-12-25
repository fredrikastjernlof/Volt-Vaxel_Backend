const protocolTemplate = require('../models/protocolTemplatesModel');

// Create a new protocol template
exports.createProtocolTemplate = async (request, h) => {
    try {
        const steps = request.payload.steps.map((step, index) => ({
            stepNumber: index + 1,
            description: step.description,
        }));

        const newTemplate = await protocolTemplate.create({
            ...request.payload,
            steps,
        });

        return h.response(newTemplate).code(201);
    } catch (error) {
        return h.response({
            message: 'Failed to create protocol template',
        }).code(500);
    }
};

// Get all protocol templates
exports.getAllProtocolTemplates = async (request, h) => {
    try {
        const templates = await protocolTemplate.find();
        return h.response(templates).code(200);
    } catch (error) {
        return h.response({
            message: 'Failed to retrieve protocol templates',
        }).code(500);
    }
};

// Get a protocol template by ID
exports.getProtocolTemplateById = async (request, h) => {
    try {
        const template = await protocolTemplate.findById(request.params.id);

        if (!template) {
            return h.response({
                message: 'Protocol template not found',
            }).code(404);
        }

        return h.response(template).code(200);
    } catch (error) {
        if (error.name === 'CastError') {
            return h.response({
                message: 'Invalid protocol template ID',
            }).code(400);
        }

        return h.response({
            message: 'Failed to retrieve protocol template',
        }).code(500);
    }
};

// Update a protocol template by ID
exports.updateProtocolTemplateById = async (request, h) => {
    try {
        const updateData = { ...request.payload };

        if (updateData.steps) {
            updateData.steps = updateData.steps.map((step, index) => ({
                stepNumber: index + 1,
                description: step.description,
            }));
        }

        const updatedTemplate = await protocolTemplate.findByIdAndUpdate(
            request.params.id,
            updateData,
            { returnDocument: 'after', runValidators: true }
        );

        if (!updatedTemplate) {
            return h.response({
                message: 'Protocol template not found',
            }).code(404);
        }

        return h.response(updatedTemplate).code(200);
    } catch (error) {
        if (error.name === 'CastError') {
            return h.response({
                message: 'Invalid protocol template ID',
            }).code(400);
        }

        return h.response({
            message: 'Failed to update protocol template',
        }).code(500);
    }
};

// Update the status of a protocol template by ID
exports.updateProtocolTemplateStatusById = async (request, h) => {
    try {
        const updatedTemplate = await protocolTemplate.findByIdAndUpdate(
            request.params.id,
            { isActive: request.payload.isActive },
            { returnDocument: 'after', runValidators: true }
        );

        if (!updatedTemplate) {
            return h.response({
                message: 'Protocol template not found',
            }).code(404);
        }

        return h.response(updatedTemplate).code(200);
    } catch (error) {
        if (error.name === 'CastError') {
            return h.response({
                message: 'Invalid protocol template ID',
            }).code(400);
        }

        return h.response({
            message: 'Failed to update protocol template status',
        }).code(500);
    }
};

// Delete protocol template by ID
exports.deleteProtocolTemplateById = async (request, h) => {
    try {
        const deletedTemplate = await protocolTemplate.findByIdAndDelete(request.params.id);

        if (!deletedTemplate) {
            return h.response({ message: 'Protocol template not found' }).code(404);
        }

        return h.response().code(204);
    } catch (error) {
        if (error.name === 'CastError') {
            return h.response({ message: 'Invalid protocol template ID' }).code(400);
        }

        return h.response({ message: 'Failed to delete protocol template' }).code(500);
    }
};
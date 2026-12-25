const protocolTemplatesController = require('../controllers/protocolTemplatesController');
const protocolTemplatesValidation = require('../validators/protocolTemplatesValidator');

module.exports = (server) => {
    server.route([
        {
            method: 'POST',
            path: '/protocol-templates',
            handler: protocolTemplatesController.createProtocolTemplate,
            options: {
                auth: {
                    scope: ['manager', 'planner'],
                },
                validate: {
                    payload: protocolTemplatesValidation.createProtocolTemplateSchema,
                },
            },
        },
        {
            method: 'GET',
            path: '/protocol-templates',
            handler: protocolTemplatesController.getAllProtocolTemplates,
            options: {
                auth: {
                    scope: ['manager', 'planner', 'repairer', 'warehouse'],
                },
            },
        },
        {
            method: 'GET',
            path: '/protocol-templates/{id}',
            handler: protocolTemplatesController.getProtocolTemplateById,
            options: {
                auth: {
                    scope: ['manager', 'planner', 'repairer', 'warehouse'],
                },
            },

        },
        {
            method: 'PATCH',
            path: '/protocol-templates/{id}',
            handler: protocolTemplatesController.updateProtocolTemplateById,
            options: {
                auth: {
                    scope: ['manager', 'planner'],
                },
                validate: {
                    payload: protocolTemplatesValidation.updateProtocolTemplateSchema,
                },
            },
        },
        {
            method: 'PATCH',
            path: '/protocol-templates/{id}/status',
            handler: protocolTemplatesController.updateProtocolTemplateStatusById,
            options: {
                auth: {
                    scope: ['manager', 'planner'],
                },
                validate: {
                    payload: protocolTemplatesValidation.updateProtocolTemplateStatusSchema,
                },
            },
        },
        {
            method: 'DELETE',
            path: '/protocol-templates/{id}',
            handler: protocolTemplatesController.deleteProtocolTemplateById,
            options: {
                auth: {
                    scope: ['manager', 'planner'],
                },
            },
        },
    ]);
};

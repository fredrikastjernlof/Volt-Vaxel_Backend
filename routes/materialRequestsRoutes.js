const materialRequestsController = require('../controllers/materialRequestsController');

const {
    createMaterialRequestSchema,
    updateApprovalStatusSchema,
    updateDeliveryStatusSchema,
} = require('../validators/materialRequestsValidator');

module.exports = (server) => {
    server.route([
        // Create material request
        {
            method: 'POST',
            path: '/material-requests',
            handler: materialRequestsController.createMaterialRequest,
            options: {
                auth: {
                    scope: ['manager', 'planner', 'repairer'],
                },
                validate: {
                    payload: createMaterialRequestSchema,
                },
            },
        },

        // Get all material requests
        {
            method: 'GET',
            path: '/material-requests',
            handler: materialRequestsController.getAllMaterialRequests,
            options: {
                auth: {
                    scope: ['manager', 'planner', 'repairer', 'warehouse'],
                },
            },
        },

        // Get material request by ID
        {
            method: 'GET',
            path: '/material-requests/{id}',
            handler: materialRequestsController.getMaterialRequestById,
            options: {
                auth: {
                    scope: ['manager', 'planner', 'repairer', 'warehouse'],
                },
            },
        },

        // Approve or reject material request
        {
            method: 'PATCH',
            path: '/material-requests/{id}/approval-status',
            handler: materialRequestsController.updateApprovalStatusById,
            options: {
                auth: {
                    scope: ['manager', 'planner'],
                },
                validate: {
                    payload: updateApprovalStatusSchema,
                },
            },
        },

        // Update delivery status
        {
            method: 'PATCH',
            path: '/material-requests/{id}/delivery-status',
            handler: materialRequestsController.updateDeliveryStatusById,
            options: {
                auth: {
                    scope: ['warehouse'],
                },
                validate: {
                    payload: updateDeliveryStatusSchema,
                },
            },
        },
    ]);
};
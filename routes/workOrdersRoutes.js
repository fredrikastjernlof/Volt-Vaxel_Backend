const workOrdersController = require('../controllers/workOrdersController');

const {
    createWorkOrderSchema,
    updateWorkOrderSchema,
    updateWorkOrderStatusSchema,
    assignWorkerSchema,
    changeResponsibleWorkerSchema,
    signProtocolStepSchema,
} = require('../validators/workOrdersValidator');

module.exports = (server) => {
    server.route([
        // Create work order
        {
            method: 'POST',
            path: '/work-orders',
            handler: workOrdersController.createWorkOrder,
            options: {
                auth: {
                    scope: ['manager', 'planner'],
                },
                validate: {
                    payload: createWorkOrderSchema,
                },
            },
        },

        // Get all work orders
        {
            method: 'GET',
            path: '/work-orders',
            handler: workOrdersController.getAllWorkOrders,
            options: {
                auth: {
                    scope: ['manager', 'planner', 'repairer', 'warehouse'],
                },
            },
        },

        // Get work order by ID
        {
            method: 'GET',
            path: '/work-orders/{id}',
            handler: workOrdersController.getWorkOrderById,
            options: {
                auth: {
                    scope: ['manager', 'planner', 'repairer', 'warehouse'],
                },
            },
        },

        // Update work order
        {
            method: 'PATCH',
            path: '/work-orders/{id}',
            handler: workOrdersController.updateWorkOrderById,
            options: {
                auth: {
                    scope: ['manager', 'planner'],
                },
                validate: {
                    payload: updateWorkOrderSchema,
                },
            },
        },

        // Change responsible worker
        {
            method: 'PATCH',
            path: '/work-orders/{id}/responsible-worker',
            handler: workOrdersController.changeResponsibleWorkerById,
            options: {
                auth: {
                    scope: ['manager', 'planner'],
                },
                validate: {
                    payload: changeResponsibleWorkerSchema,
                },
            },
        },

        // Assign or reactivate worker
        {
            method: 'POST',
            path: '/work-orders/{id}/workers',
            handler: workOrdersController.assignWorkerById,
            options: {
                auth: {
                    scope: ['manager', 'planner', 'repairer'],
                },
                validate: {
                    payload: assignWorkerSchema,
                },
            },
        },

        // End own assignment
        {
            method: 'PATCH',
            path: '/work-orders/{id}/workers/me/end',
            handler: workOrdersController.endAssignmentById,
            options: {
                auth: {
                    scope: ['manager', 'planner', 'repairer'],
                },
            },
        },

        // Sign protocol step
        {
            method: 'PATCH',
            path: '/work-orders/{id}/protocol-steps/{stepNumber}/sign',
            handler: workOrdersController.signProtocolStepById,
            options: {
                auth: {
                    scope: ['manager', 'planner', 'repairer'],
                },
                validate: {
                    payload: signProtocolStepSchema,
                },
            },
        },

        // Update work order status
        {
            method: 'PATCH',
            path: '/work-orders/{id}/status',
            handler: workOrdersController.updateWorkOrderStatusById,
            options: {
                auth: {
                    scope: ['manager', 'planner', 'repairer'],
                },
                validate: {
                    payload: updateWorkOrderStatusSchema,
                },
            },
        },
    ]);
};
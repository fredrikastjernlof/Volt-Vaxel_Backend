const stockMovementsController = require('../controllers/stockMovementsController');

const {
    directWithdrawalSchema,
    stockDeliverySchema,
    stockReturnSchema,
    stockAdjustmentSchema,
} = require('../validators/stockMovementsValidator');

module.exports = (server) => {
    server.route([
        // Register direct withdrawal
        {
            method: 'POST',
            path: '/stock-movements/direct-withdrawal',
            handler: stockMovementsController.createDirectWithdrawal,
            options: {
                auth: {
                    scope: ['manager', 'planner', 'repairer'],
                },
                validate: {
                    payload: directWithdrawalSchema,
                },
            },
        },

        // Register stock delivery
        {
            method: 'POST',
            path: '/stock-movements/delivery',
            handler: stockMovementsController.createStockDelivery,
            options: {
                auth: {
                    scope: ['warehouse'],
                },
                validate: {
                    payload: stockDeliverySchema,
                },
            },
        },

        // Register stock return
        {
            method: 'POST',
            path: '/stock-movements/return',
            handler: stockMovementsController.createStockReturn,
            options: {
                auth: {
                    scope: ['warehouse'],
                },
                validate: {
                    payload: stockReturnSchema,
                },
            },
        },

        // Register stock adjustment
        {
            method: 'POST',
            path: '/stock-movements/adjustment',
            handler: stockMovementsController.createStockAdjustment,
            options: {
                auth: {
                    scope: ['warehouse'],
                },
                validate: {
                    payload: stockAdjustmentSchema,
                },
            },
        },

        // Get all stock movements
        {
            method: 'GET',
            path: '/stock-movements',
            handler: stockMovementsController.getAllStockMovements,
            options: {
                auth: {
                    scope: ['manager', 'planner', 'repairer', 'warehouse'],
                },
            },
        },

        // Get stock movement by ID
        {
            method: 'GET',
            path: '/stock-movements/{id}',
            handler: stockMovementsController.getStockMovementById,
            options: {
                auth: {
                    scope: ['manager', 'planner', 'repairer', 'warehouse'],
                },
            },
        },
    ]);
};
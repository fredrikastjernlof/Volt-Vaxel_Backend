const StockMovement = require('../models/stockMovementsModel');
const WorkOrder = require('../models/workOrdersModel');
const stockMovementsService = require('../services/stockMovementsService');

// Handle stock movement errors
const handleStockMovementError = (error, h) => {
    switch (error.message) {
        case 'PRODUCT_NOT_FOUND':
            return h.response({
                message: 'Product not found'
            }).code(404);

        case 'WORK_ORDER_NOT_FOUND':
            return h.response({
                message: 'Work order not found'
            }).code(404);

        case 'PRODUCT_INACTIVE':
            return h.response({
                message: 'Product is inactive'
            }).code(409);

        case 'INVALID_WORK_ORDER_STATUS':
            return h.response({
                message: 'Work order is not open for stock withdrawals'
            }).code(409);

        case 'NO_ACTIVE_ASSIGNMENT':
            return h.response({
                message: 'No active assignment found'
            }).code(403);

        case 'DIRECT_WITHDRAWAL_NOT_ALLOWED':
            return h.response({
                message: 'Product is not available for direct withdrawal'
            }).code(409);

        case 'STOCK_UPDATE_CONFLICT':
            return h.response({
                message: 'Insufficient stock or stock update conflict'
            }).code(409);

        case 'RETURN_QUANTITY_EXCEEDED':
            return h.response({
                message: 'Return quantity exceeds withdrawn quantity'
            }).code(409);
    }

    if (error.name === 'CastError') {
        return h.response({
            message: 'Invalid ID'
        }).code(400);
    }

    console.error(error);

    return h.response({
        message: 'Failed to process stock movement'
    }).code(500);
};

// Create direct withdrawal
exports.createDirectWithdrawal = async (request, h) => {
    try {
        const stockMovement = await stockMovementsService
            .createDirectWithdrawal(
                request.payload,
                request.auth.credentials.id
            );

        return h.response(stockMovement).code(201);
    } catch (error) {
        return handleStockMovementError(error, h);
    }
};

// Create stock delivery
exports.createStockDelivery = async (request, h) => {
    try {
        const stockMovement = await stockMovementsService
            .createStockDelivery(
                request.payload,
                request.auth.credentials.id
            );

        return h.response(stockMovement).code(201);
    } catch (error) {
        return handleStockMovementError(error, h);
    }
};

// Create stock return
exports.createStockReturn = async (request, h) => {
    try {
        const stockMovement = await stockMovementsService
            .createStockReturn(
                request.payload,
                request.auth.credentials.id
            );

        return h.response(stockMovement).code(201);
    } catch (error) {
        return handleStockMovementError(error, h);
    }
};

// Create stock adjustment
exports.createStockAdjustment = async (request, h) => {
    try {
        const stockMovement = await stockMovementsService
            .createStockAdjustment(
                request.payload,
                request.auth.credentials.id
            );

        return h.response(stockMovement).code(201);
    } catch (error) {
        return handleStockMovementError(error, h);
    }
};

// Get all stock movements
exports.getAllStockMovements = async (request, h) => {
    try {
        const { id, role } = request.auth.credentials;
        const filter = {};

        if (role === 'repairer') {
            const workOrders = await WorkOrder.find({
                'assignedWorkers.userId': id,
            }).select('_id');

            filter.$or = [
                {
                    type: 'directWithdrawal',
                    performedBy: id,
                },
                {
                    workOrderId: {
                        $in: workOrders.map(order => order._id),
                    },
                    type: {
                        $in: ['withdrawal', 'directWithdrawal', 'return'],
                    },
                },
            ];
        }

        const stockMovements = await StockMovement.find(filter)
            .sort({ createdAt: -1 });

        return h.response(stockMovements).code(200);
    } catch (error) {
        return handleStockMovementError(error, h);
    }
};

// Get stock movement by ID
exports.getStockMovementById = async (request, h) => {
    try {
        const { id, role } = request.auth.credentials;

        const stockMovement = await StockMovement.findById(
            request.params.id
        );

        if (!stockMovement) {
            return h.response({
                message: 'Stock movement not found'
            }).code(404);
        }

        if (role === 'repairer') {
            const isOwnWithdrawal =
                stockMovement.type === 'directWithdrawal' &&
                stockMovement.performedBy.toString() === id;

            const isOrderMovement =
                stockMovement.workOrderId &&
                ['withdrawal', 'directWithdrawal', 'return']
                    .includes(stockMovement.type);

            const isAssigned = isOrderMovement
                ? await WorkOrder.exists({
                    _id: stockMovement.workOrderId,
                    'assignedWorkers.userId': id,
                })
                : false;

            if (!isOwnWithdrawal && !isAssigned) {
                return h.response({
                    message: 'Stock movement not found'
                }).code(404);
            }
        }

        return h.response(stockMovement).code(200);
    } catch (error) {
        return handleStockMovementError(error, h);
    }
};
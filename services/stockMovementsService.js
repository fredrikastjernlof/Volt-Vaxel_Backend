
const mongoose = require('mongoose');
const StockMovement = require('../models/stockMovementsModel');
const Product = require('../models/productsModel');
const WorkOrder = require('../models/workOrdersModel');

// Update stock balance and register stock movement
exports.registerStockMovement = async (data, session) => {
    const { productId, direction, quantity } = data;

    const product = await Product.findById(productId).session(session);

    if (!product) {
        throw new Error('PRODUCT_NOT_FOUND');
    }

    const allowsInactiveProduct = ['return', 'adjustment'].includes(data.type);

    if (!product.isActive && !allowsInactiveProduct) {
        throw new Error('PRODUCT_INACTIVE');
    }

    const filter = {
        _id: productId,
    };

    if (!allowsInactiveProduct) {
        filter.isActive = true;
    }

    if (direction === 'decrease') {
        filter.quantity = { $gte: quantity };
    }

    const updatedProduct = await Product.findOneAndUpdate(
        filter,
        {
            $inc: {
                quantity: direction === 'increase'
                    ? quantity
                    : -quantity,
            },
        },
        {
            returnDocument: 'after',
            runValidators: true,
            session,
        }
    );

    if (!updatedProduct) {
        throw new Error('STOCK_UPDATE_CONFLICT');
    }

    const [stockMovement] = await StockMovement.create(
        [data],
        { session }
    );

    return stockMovement;
};

// Register direct withdrawal
exports.createDirectWithdrawal = async (data, userId) => {
    const session = await mongoose.startSession();

    try {
        return await session.withTransaction(async () => {
            const workOrder = await WorkOrder.findById(
                data.workOrderId
            ).session(session);

            if (!workOrder) {
                throw new Error('WORK_ORDER_NOT_FOUND');
            }

            if (!['planned', 'inProgress', 'returned'].includes(workOrder.status)) {
                throw new Error('INVALID_WORK_ORDER_STATUS');
            }

            const isAssigned = workOrder.assignedWorkers.some(
                worker => worker.userId.toString() === userId && worker.isActive
            );

            if (!isAssigned) {
                throw new Error('NO_ACTIVE_ASSIGNMENT');
            }

            const product = await Product.findById(
                data.productId
            ).session(session);

            if (!product) {
                throw new Error('PRODUCT_NOT_FOUND');
            }

            if (product.withdrawalClass !== 'direct') {
                throw new Error('DIRECT_WITHDRAWAL_NOT_ALLOWED');
            }

            // Coordinate concurrent changes to the work order
            await WorkOrder.updateOne(
                { _id: workOrder._id },
                { $set: { updatedAt: new Date() } },
                { session }
            );

            return await exports.registerStockMovement(
                {
                    ...data,
                    type: 'directWithdrawal',
                    direction: 'decrease',
                    performedBy: userId,
                },
                session
            );
        });
    } finally {
        await session.endSession();
    }
};

// Register stock delivery
exports.createStockDelivery = async (data, userId) => {
    const session = await mongoose.startSession();

    try {
        return await session.withTransaction(async () => {
            return await exports.registerStockMovement(
                {
                    ...data,
                    type: 'delivery',
                    direction: 'increase',
                    performedBy: userId,
                },
                session
            );
        });
    } finally {
        await session.endSession();
    }
};

// Register stock return
exports.createStockReturn = async (data, userId) => {
    const session = await mongoose.startSession();

    try {
        return await session.withTransaction(async () => {
            const workOrder = await WorkOrder.findById(
                data.workOrderId
            ).session(session);

            if (!workOrder) {
                throw new Error('WORK_ORDER_NOT_FOUND');
            }

            const movements = await StockMovement.find({
                productId: data.productId,
                workOrderId: data.workOrderId,
                type: {
                    $in: ['withdrawal', 'directWithdrawal', 'return'],
                },
            }).session(session);

            const returnableQuantity = movements.reduce(
                (total, movement) => {
                    return movement.type === 'return'
                        ? total - movement.quantity
                        : total + movement.quantity;
                },
                0
            );

            if (data.quantity > returnableQuantity) {
                throw new Error('RETURN_QUANTITY_EXCEEDED');
            }

            return await exports.registerStockMovement(
                {
                    ...data,
                    type: 'return',
                    direction: 'increase',
                    performedBy: userId,
                },
                session
            );
        });
    } finally {
        await session.endSession();
    }
};

// Register stock adjustment
exports.createStockAdjustment = async (data, userId) => {
    const session = await mongoose.startSession();

    try {
        return await session.withTransaction(async () => {
            return await exports.registerStockMovement(
                {
                    ...data,
                    type: 'adjustment',
                    performedBy: userId,
                },
                session
            );
        });
    } finally {
        await session.endSession();
    }
};
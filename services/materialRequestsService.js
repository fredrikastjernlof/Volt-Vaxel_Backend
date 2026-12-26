const mongoose = require('mongoose');
const MaterialRequest = require('../models/materialRequestsModel');
const WorkOrder = require('../models/workOrdersModel');
const Product = require('../models/productsModel');
const stockMovementsService = require('./stockMovementsService');

// Create material request
exports.createMaterialRequest = async (data, userId) => {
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
                worker => worker.userId.toString() === userId &&
                    worker.isActive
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

            if (!product.isActive) {
                throw new Error('PRODUCT_INACTIVE');
            }

            if (product.withdrawalClass === 'direct') {
                throw new Error('DIRECT_WITHDRAWAL_REQUIRED');
            }

            const approvalStatus = product.withdrawalClass === 'approval'
                ? 'pending'
                : 'notRequired';

            // Coordinate concurrent changes to the work order
            await WorkOrder.updateOne(
                { _id: workOrder._id },
                { $set: { updatedAt: new Date() } },
                { session }
            );

            const [materialRequest] = await MaterialRequest.create([{
                ...data,
                requestedBy: userId,
                approvalStatus,
            }], { session });

            return materialRequest;
        });
    } finally {
        await session.endSession();
    }
};

// Approve or reject material request
exports.updateApprovalStatus = async (requestId, approvalStatus, userId) => {
    const materialRequest = await MaterialRequest.findById(requestId);

    if (!materialRequest) {
        throw new Error('MATERIAL_REQUEST_NOT_FOUND');
    }

    if (materialRequest.approvalStatus !== 'pending') {
        throw new Error('INVALID_APPROVAL_STATUS');
    }

    const updatedRequest = await MaterialRequest.findOneAndUpdate(
        {
            _id: requestId,
            approvalStatus: 'pending',
        },
        {
            approvalStatus,
            approvedBy: userId,
            approvedAt: new Date(),
        },
        {
            returnDocument: 'after',
            runValidators: true,
        }
    );

    if (!updatedRequest) {
        throw new Error('APPROVAL_UPDATE_CONFLICT');
    }

    return updatedRequest;
};

// Update delivery status
exports.updateDeliveryStatus = async (requestId, data, userId) => {
    const session = await mongoose.startSession();

    try {
        return await session.withTransaction(async () => {
            const materialRequest = await MaterialRequest.findById(
                requestId
            ).session(session);

            if (!materialRequest) {
                throw new Error('MATERIAL_REQUEST_NOT_FOUND');
            }

            if (!['notRequired', 'approved'].includes(
                materialRequest.approvalStatus
            )) {
                throw new Error('MATERIAL_REQUEST_NOT_APPROVED');
            }

            const allowedTransitions = {
                received: ['backordered', 'onTheWay'],
                backordered: ['backordered', 'onTheWay'],
                onTheWay: ['delivered'],
                delivered: [],
            };

            if (!allowedTransitions[materialRequest.deliveryStatus]
                .includes(data.deliveryStatus)) {
                throw new Error('INVALID_DELIVERY_STATUS_TRANSITION');
            }

            if (data.deliveryStatus === 'onTheWay') {
                await stockMovementsService.registerStockMovement(
                    {
                        productId: materialRequest.productId,
                        workOrderId: materialRequest.workOrderId,
                        materialRequestId: materialRequest._id,
                        quantity: materialRequest.quantity,
                        type: 'withdrawal',
                        direction: 'decrease',
                        performedBy: userId,
                    },
                    session
                );
            }

            const updatedRequest = await MaterialRequest.findOneAndUpdate(
                {
                    _id: requestId,
                    deliveryStatus: materialRequest.deliveryStatus,
                },
                {
                    deliveryStatus: data.deliveryStatus,
                    estimatedDeliveryDate: data.deliveryStatus === 'backordered'
                        ? data.estimatedDeliveryDate
                        : null,
                },
                {
                    returnDocument: 'after',
                    runValidators: true,
                    session,
                }
            );

            if (!updatedRequest) {
                throw new Error('DELIVERY_UPDATE_CONFLICT');
            }

            return updatedRequest;
        });
    } finally {
        await session.endSession();
    }
};
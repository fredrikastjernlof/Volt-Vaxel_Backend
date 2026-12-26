const MaterialRequest = require('../models/materialRequestsModel');
const WorkOrder = require('../models/workOrdersModel');
const materialRequestsService = require('../services/materialRequestsService');

// Create material request
exports.createMaterialRequest = async (request, h) => {
    try {
        const materialRequest = await materialRequestsService
            .createMaterialRequest(
                request.payload,
                request.auth.credentials.id
            );

        return h.response(materialRequest).code(201);
    } catch (error) {
        switch (error.message) {
            case 'WORK_ORDER_NOT_FOUND':
                return h.response({
                    message: 'Work order not found'
                }).code(404);

            case 'INVALID_WORK_ORDER_STATUS':
                return h.response({
                    message: 'Work order is not open for material requests'
                }).code(409);

            case 'NO_ACTIVE_ASSIGNMENT':
                return h.response({
                    message: 'No active assignment found'
                }).code(403);

            case 'PRODUCT_NOT_FOUND':
                return h.response({
                    message: 'Product not found'
                }).code(404);

            case 'PRODUCT_INACTIVE':
                return h.response({
                    message: 'Product is inactive'
                }).code(409);

            case 'DIRECT_WITHDRAWAL_REQUIRED':
                return h.response({
                    message: 'Product must be withdrawn directly'
                }).code(409);
        }

        console.error(error);

        return h.response({
            message: 'Failed to create material request'
        }).code(500);
    }
};

// Get all material requests
exports.getAllMaterialRequests = async (request, h) => {
    try {
        const { id, role } = request.auth.credentials;
        const filter = {};

        if (role === 'repairer') {
            const workOrders = await WorkOrder.find({
                'assignedWorkers.userId': id,
            }).select('_id');

            filter.workOrderId = {
                $in: workOrders.map(order => order._id),
            };
        }

        const materialRequests = await MaterialRequest.find(filter);

        return h.response(materialRequests).code(200);
    } catch (error) {
        console.error(error);

        return h.response({
            message: 'Failed to retrieve material requests'
        }).code(500);
    }
};

// Get material request by ID
exports.getMaterialRequestById = async (request, h) => {
    try {
        const { id, role } = request.auth.credentials;

        const materialRequest = await MaterialRequest.findById(
            request.params.id
        );

        if (!materialRequest) {
            return h.response({
                message: 'Material request not found'
            }).code(404);
        }

        if (role === 'repairer') {
            const workOrder = await WorkOrder.exists({
                _id: materialRequest.workOrderId,
                'assignedWorkers.userId': id,
            });

            if (!workOrder) {
                return h.response({
                    message: 'Material request not found'
                }).code(404);
            }
        }

        return h.response(materialRequest).code(200);
    } catch (error) {
        if (error.name === 'CastError') {
            return h.response({
                message: 'Invalid material request ID'
            }).code(400);
        }

        console.error(error);

        return h.response({
            message: 'Failed to retrieve material request'
        }).code(500);
    }
};

// Approve or reject material request
exports.updateApprovalStatusById = async (request, h) => {
    try {
        const materialRequest = await materialRequestsService
            .updateApprovalStatus(
                request.params.id,
                request.payload.approvalStatus,
                request.auth.credentials.id
            );

        return h.response(materialRequest).code(200);
    } catch (error) {
        switch (error.message) {
            case 'MATERIAL_REQUEST_NOT_FOUND':
                return h.response({
                    message: 'Material request not found'
                }).code(404);

            case 'INVALID_APPROVAL_STATUS':
                return h.response({
                    message: 'Material request is not pending approval'
                }).code(409);

            case 'APPROVAL_UPDATE_CONFLICT':
                return h.response({
                    message: 'Approval status has already changed'
                }).code(409);
        }

        if (error.name === 'CastError') {
            return h.response({
                message: 'Invalid material request ID'
            }).code(400);
        }

        console.error(error);

        return h.response({
            message: 'Failed to update approval status'
        }).code(500);
    }
};

// Update delivery status
exports.updateDeliveryStatusById = async (request, h) => {
    try {
        const materialRequest = await materialRequestsService
            .updateDeliveryStatus(
                request.params.id,
                request.payload,
                request.auth.credentials.id
            );

        return h.response(materialRequest).code(200);
    } catch (error) {
        switch (error.message) {
            case 'MATERIAL_REQUEST_NOT_FOUND':
                return h.response({
                    message: 'Material request not found'
                }).code(404);

            case 'MATERIAL_REQUEST_NOT_APPROVED':
                return h.response({
                    message: 'Material request is not approved'
                }).code(409);

            case 'INVALID_DELIVERY_STATUS_TRANSITION':
                return h.response({
                    message: 'Invalid delivery status transition'
                }).code(409);

            case 'DELIVERY_UPDATE_CONFLICT':
                return h.response({
                    message: 'Delivery status has already changed'
                }).code(409);

            case 'PRODUCT_NOT_FOUND':
                return h.response({
                    message: 'Product not found'
                }).code(404);

            case 'PRODUCT_INACTIVE':
                return h.response({
                    message: 'Product is inactive'
                }).code(409);

            case 'STOCK_UPDATE_CONFLICT':
                return h.response({
                    message: 'Insufficient stock or stock update conflict'
                }).code(409);
        }

        if (error.name === 'CastError') {
            return h.response({
                message: 'Invalid material request ID'
            }).code(400);
        }

        console.error(error);

        return h.response({
            message: 'Failed to update delivery status'
        }).code(500);
    }
};
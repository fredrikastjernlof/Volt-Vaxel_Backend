const WorkOrder = require('../models/workOrdersModel');
const workOrdersService = require('../services/workOrdersService');

// Create a new work order
exports.createWorkOrder = async (request, h) => {
    try {
        const workOrder = await workOrdersService.createWorkOrder(
            request.payload,
            request.auth.credentials.id
        );

        return h.response(workOrder).code(201);
    } catch (error) {
        switch (error.message) {
            case 'FAULT_REPORT_NOT_FOUND':
                return h.response({
                    message: 'Fault report not found'
                }).code(404);

            case 'INVALID_FAULT_REPORT_STATUS':
                return h.response({
                    message: 'Fault report must be under review or planned'
                }).code(409);

            case 'INVALID_PROTOCOL_TEMPLATE':
                return h.response({
                    message: 'Protocol template not found or inactive'
                }).code(400);

            case 'INVALID_ASSIGNED_WORKERS':
                return h.response({
                    message: 'All assigned workers must be active repairers'
                }).code(400);

            case 'INVALID_RESPONSIBLE_WORKER':
                return h.response({
                    message: 'Responsible worker must be an active repairer'
                }).code(400);
        }

        if (error.code === 11000) {
            return h.response({
                message: 'Order number already exists'
            }).code(409);
        }

        console.error(error);

        return h.response({
            message: 'Failed to create work order'
        }).code(500);
    }
};

// Get all work orders
exports.getAllWorkOrders = async (request, h) => {
    try {
        const { role } = request.auth.credentials;

        const projection = ['manager', 'planner'].includes(role)
            ? ''
            : '-estimatedHours -hourlyRate';

        const workOrders = await WorkOrder.find()
            .select(projection);

        return h.response(workOrders).code(200);
    } catch (error) {
        return h.response({
            message: 'Failed to retrieve work orders'
        }).code(500);
    }
};

// Get work order by ID
exports.getWorkOrderById = async (request, h) => {
    try {
        const { role } = request.auth.credentials;

        const projection = ['manager', 'planner'].includes(role)
            ? ''
            : '-estimatedHours -hourlyRate';

        const workOrder = await WorkOrder.findById(request.params.id)
            .select(projection);

        if (!workOrder) {
            return h.response({
                message: 'Work order not found'
            }).code(404);
        }

        return h.response(workOrder).code(200);
    } catch (error) {
        if (error.name === 'CastError') {
            return h.response({
                message: 'Invalid work order ID'
            }).code(400);
        }

        return h.response({
            message: 'Failed to retrieve work order'
        }).code(500);
    }
};

// Update work order by ID
exports.updateWorkOrderById = async (request, h) => {
    try {
        const workOrder = await WorkOrder.findById(request.params.id);

        if (!workOrder) {
            return h.response({
                message: 'Work order not found'
            }).code(404);
        }

        if (workOrder.status === 'completed') {
            return h.response({
                message: 'Cannot update a completed work order'
            }).code(409);
        }

        const updatedWorkOrder = await WorkOrder.findOneAndUpdate(
            {
                _id: request.params.id,
                status: { $ne: 'completed' },
            },
            request.payload,
            {
                returnDocument: 'after',
                runValidators: true,
            }
        );

        if (!updatedWorkOrder) {
            return h.response({
                message: 'Work order is no longer available for updates'
            }).code(409);
        }

        return h.response(updatedWorkOrder).code(200);
    } catch (error) {
        if (error.name === 'CastError') {
            return h.response({
                message: 'Invalid work order ID'
            }).code(400);
        }

        return h.response({
            message: 'Failed to update work order'
        }).code(500);
    }
};

// Change responsible worker
exports.changeResponsibleWorkerById = async (request, h) => {
    try {
        const workOrder = await workOrdersService.changeResponsibleWorker(
            request.params.id,
            request.payload.userId
        );

        return h.response(workOrder).code(200);
    } catch (error) {
        switch (error.message) {
            case 'WORK_ORDER_NOT_FOUND':
                return h.response({
                    message: 'Work order not found'
                }).code(404);

            case 'WORK_ORDER_COMPLETED':
                return h.response({
                    message: 'Cannot update a completed work order'
                }).code(409);

            case 'INVALID_ASSIGNED_WORKERS':
                return h.response({
                    message: 'All assigned workers must be active and eligible'
                }).code(400);

            case 'INVALID_RESPONSIBLE_WORKER':
                return h.response({
                    message: 'Responsible worker must be an active repairer'
                }).code(400);
        }

        if (error.name === 'CastError') {
            return h.response({
                message: 'Invalid work order ID'
            }).code(400);
        }

        console.error(error);

        return h.response({
            message: 'Failed to change responsible worker'
        }).code(500);
    }
};

// Assign or reactivate a worker
exports.assignWorkerById = async (request, h) => {
    try {
        const workOrder = await workOrdersService.assignWorker(
            request.params.id,
            request.payload.userId,
            request.auth.credentials
        );

        const response = workOrder.toObject();

        if (request.auth.credentials.role === 'repairer') {
            delete response.estimatedHours;
            delete response.hourlyRate;
        }

        return h.response(response).code(200);
    } catch (error) {
        switch (error.message) {
            case 'WORK_ORDER_NOT_FOUND':
                return h.response({
                    message: 'Work order not found'
                }).code(404);

            case 'FORBIDDEN':
                return h.response({
                    message: 'Not authorized to assign workers'
                }).code(403);

            case 'WORK_ORDER_COMPLETED':
                return h.response({
                    message: 'Cannot update a completed work order'
                }).code(409);

            case 'INVALID_ASSIGNED_WORKERS':
                return h.response({
                    message: 'Worker must be active and eligible'
                }).code(400);

            case 'WORKER_ALREADY_ASSIGNED':
                return h.response({
                    message: 'Worker is already assigned'
                }).code(409);
        }

        if (error.name === 'CastError') {
            return h.response({
                message: 'Invalid work order ID'
            }).code(400);
        }

        console.error(error);

        return h.response({
            message: 'Failed to assign worker'
        }).code(500);
    }
};

// End own assignment
exports.endAssignmentById = async (request, h) => {
    try {
        const workOrder = await workOrdersService.endAssignment(
            request.params.id,
            request.auth.credentials.id
        );

        const response = workOrder.toObject();

        if (request.auth.credentials.role === 'repairer') {
            delete response.estimatedHours;
            delete response.hourlyRate;
        }

        return h.response(response).code(200);
    } catch (error) {
        switch (error.message) {
            case 'WORK_ORDER_NOT_FOUND':
                return h.response({
                    message: 'Work order not found'
                }).code(404);

            case 'WORK_ORDER_COMPLETED':
                return h.response({
                    message: 'Work order is completed'
                }).code(409);

            case 'RESPONSIBLE_WORKER_CANNOT_LEAVE':
                return h.response({
                    message: 'Responsible worker cannot end their assignment'
                }).code(409);

            case 'NO_ACTIVE_ASSIGNMENT':
                return h.response({
                    message: 'No active assignment found'
                }).code(403);
        }

        if (error.name === 'CastError') {
            return h.response({
                message: 'Invalid work order ID'
            }).code(400);
        }

        console.error(error);

        return h.response({
            message: 'Failed to end assignment'
        }).code(500);
    }
};

// Sign a protocol step
exports.signProtocolStepById = async (request, h) => {
    try {
        const stepNumber = Number(request.params.stepNumber);

        if (!Number.isInteger(stepNumber) || stepNumber < 1) {
            return h.response({
                message: 'Invalid step number'
            }).code(400);
        }

        const workOrder = await workOrdersService.signProtocolStep(
            request.params.id,
            stepNumber,
            request.auth.credentials.id,
            request.payload?.comment
        );

        const response = workOrder.toObject();

        if (request.auth.credentials.role === 'repairer') {
            delete response.estimatedHours;
            delete response.hourlyRate;
        }

        return h.response(response).code(200);
    } catch (error) {
        switch (error.message) {
            case 'WORK_ORDER_NOT_FOUND':
                return h.response({
                    message: 'Work order not found'
                }).code(404);

            case 'NO_ACTIVE_ASSIGNMENT':
                return h.response({
                    message: 'No active assignment found'
                }).code(403);

            case 'INVALID_WORK_ORDER_STATUS':
                return h.response({
                    message: 'Work order must be in progress'
                }).code(409);

            case 'PROTOCOL_STEP_NOT_FOUND':
                return h.response({
                    message: 'Protocol step not found'
                }).code(404);

            case 'PROTOCOL_STEP_ALREADY_SIGNED':
                return h.response({
                    message: 'Protocol step is already signed'
                }).code(409);

            case 'PROTOCOL_STEP_UPDATE_CONFLICT':
                return h.response({
                    message: 'Protocol step could not be updated'
                }).code(409);
        }

        if (error.name === 'CastError') {
            return h.response({
                message: 'Invalid work order ID'
            }).code(400);
        }

        console.error(error);

        return h.response({
            message: 'Failed to sign protocol step'
        }).code(500);
    }
};

// Update work order status
exports.updateWorkOrderStatusById = async (request, h) => {
    try {
        const workOrder = await workOrdersService.updateWorkOrderStatus(
            request.params.id,
            request.payload.status,
            request.auth.credentials
        );

        const response = workOrder.toObject();

        if (request.auth.credentials.role === 'repairer') {
            delete response.estimatedHours;
            delete response.hourlyRate;
        }

        return h.response(response).code(200);
    } catch (error) {
        switch (error.message) {
            case 'WORK_ORDER_NOT_FOUND':
                return h.response({
                    message: 'Work order not found'
                }).code(404);

            case 'FAULT_REPORT_NOT_FOUND':
                return h.response({
                    message: 'Related fault report not found'
                }).code(404);

            case 'FORBIDDEN':
                return h.response({
                    message: 'Not authorized to change work order status'
                }).code(403);

            case 'INVALID_STATUS_TRANSITION':
                return h.response({
                    message: 'Invalid work order status transition'
                }).code(409);

            case 'UNSIGNED_PROTOCOL_STEPS':
                return h.response({
                    message: 'All protocol steps must be signed'
                }).code(409);

            case 'OUTSTANDING_MATERIAL_REQUESTS':
                return h.response({
                    message: 'All outstanding material requests must be resolved'
                }).code(409);
        }

        if (error.name === 'CastError') {
            return h.response({
                message: 'Invalid work order ID'
            }).code(400);
        }

        console.error(error);

        return h.response({
            message: 'Failed to update work order status'
        }).code(500);
    }
};
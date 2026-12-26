const mongoose = require('mongoose');
const WorkOrder = require('../models/workOrdersModel');
const FaultReport = require('../models/faultReportsModel');
const ProtocolTemplate = require('../models/protocolTemplatesModel');
const User = require('../models/usersModel');
const MaterialRequest = require('../models/materialRequestsModel');

// Generate work order number
const generateOrderNumber = async (session) => {
    const orders = await WorkOrder.find({
        orderNumber: { $regex: '^WO-\\d+$' },
    }).select('orderNumber').session(session);

    const highestNumber = orders.reduce((highest, order) => {
        const number = Number(order.orderNumber.split('-')[1]);
        return Math.max(highest, number);
    }, 1000);

    return `WO-${highestNumber + 1}`;
};

// Validate assigned workers
const validateWorkers = async (
    workerIds,
    session,
    allowedRoles = ['repairer', 'planner', 'manager']
) => {
    const workers = await User.find({
        _id: { $in: workerIds },
        role: { $in: allowedRoles },
        isActive: true,
        deletedAt: null,
    }).session(session);

    return workers.length === workerIds.length;
};

// Create a new work order
exports.createWorkOrder = async (data, createdBy) => {
    const session = await mongoose.startSession();

    try {
        let workOrder;

        await session.withTransaction(async () => {
            // Validate fault report
            const faultReport = await FaultReport.findById(
                data.faultReportId
            ).session(session);

            if (!faultReport) {
                throw new Error('FAULT_REPORT_NOT_FOUND');
            }

            if (!['underReview', 'planned'].includes(faultReport.status)) {
                throw new Error('INVALID_FAULT_REPORT_STATUS');
            }

            // Validate protocol template
            const template = await ProtocolTemplate.findById(
                data.protocolTemplateId
            ).session(session);

            if (!template || !template.isActive) {
                throw new Error('INVALID_PROTOCOL_TEMPLATE');
            }

            // Validate responsible worker
            if (!await validateWorkers(
                [data.responsibleWorker],
                session,
                ['repairer']
            )) {
                throw new Error('INVALID_RESPONSIBLE_WORKER');
            }

            // Validate assigned workers
            const workerIds = [...new Set([
                data.responsibleWorker,
                ...(data.assignedWorkers || []),
            ].map(id => id.toLowerCase()))];

            if (!await validateWorkers(workerIds, session)) {
                throw new Error('INVALID_ASSIGNED_WORKERS');
            }

            // Generate work order number
            const orderNumber = await generateOrderNumber(session);

            // Prepare assigned workers
            const assignedWorkers = workerIds.map(userId => ({
                userId,
            }));

            // Copy protocol steps
            const protocolSteps = template.steps.map(step => ({
                stepNumber: step.stepNumber,
                description: step.description,
            }));

            // Create work order
            const [newWorkOrder] = await WorkOrder.create([{
                ...data,
                orderNumber,
                locomotiveNumber: faultReport.locomotiveNumber,
                component: template.component,
                protocolTemplateName: template.name,
                assignedWorkers,
                protocolSteps,
                createdBy,
            }], { session });

            // Update fault report status
            await FaultReport.updateOne(
                { _id: faultReport._id },
                {
                    $set: {
                        status: 'planned',
                        updatedAt: new Date(),
                    },
                },
                { session }
            );

            workOrder = newWorkOrder;
        });

        return workOrder;
    } finally {
        await session.endSession();
    }
};

// Change responsible worker
exports.changeResponsibleWorker = async (orderId, userId) => {
    const workOrder = await WorkOrder.findById(orderId);

    if (!workOrder) {
        throw new Error('WORK_ORDER_NOT_FOUND');
    }

    if (workOrder.status === 'completed') {
        throw new Error('WORK_ORDER_COMPLETED');
    }

    if (!await validateWorkers([userId], null, ['repairer'])) {
        throw new Error('INVALID_RESPONSIBLE_WORKER');
    }

    const assignedWorker = workOrder.assignedWorkers.find(
        worker => worker.userId.toString() === userId.toLowerCase()
    );

    if (!assignedWorker) {
        workOrder.assignedWorkers.push({ userId });
    } else if (!assignedWorker.isActive) {
        assignedWorker.isActive = true;
        assignedWorker.assignedAt = new Date();
        assignedWorker.endedAt = null;
    }

    workOrder.responsibleWorker = userId;

    await workOrder.save();

    return workOrder;
};

// Assign or reactivate a worker
exports.assignWorker = async (orderId, userId, credentials) => {
    const workOrder = await WorkOrder.findById(orderId);

    if (!workOrder) {
        throw new Error('WORK_ORDER_NOT_FOUND');
    }

    // Check permissions
    const isAdmin = ['manager', 'planner'].includes(credentials.role);

    const isResponsible = credentials.role === 'repairer' &&
        workOrder.responsibleWorker.toString() === credentials.id;

    if (!isAdmin && !isResponsible) {
        throw new Error('FORBIDDEN');
    }

    if (workOrder.status === 'completed') {
        throw new Error('WORK_ORDER_COMPLETED');
    }

    // Validate repairer
    if (!await validateWorkers([userId])) {
        throw new Error('INVALID_ASSIGNED_WORKERS');
    }

    const assignedWorker = workOrder.assignedWorkers.find(
        worker => worker.userId.toString() === userId.toLowerCase()
    );

    if (assignedWorker) {
        if (assignedWorker.isActive) {
            throw new Error('WORKER_ALREADY_ASSIGNED');
        }

        // Reactivate previous assignment
        assignedWorker.isActive = true;
        assignedWorker.assignedAt = new Date();
        assignedWorker.endedAt = null;
    } else {
        // Create new assignment
        workOrder.assignedWorkers.push({ userId });
    }

    await workOrder.save();

    return workOrder;
};

// End own assignment
exports.endAssignment = async (orderId, userId) => {
    const workOrder = await WorkOrder.findById(orderId);

    if (!workOrder) {
        throw new Error('WORK_ORDER_NOT_FOUND');
    }

    if (workOrder.status === 'completed') {
        throw new Error('WORK_ORDER_COMPLETED');
    }

    if (workOrder.responsibleWorker.toString() === userId) {
        throw new Error('RESPONSIBLE_WORKER_CANNOT_LEAVE');
    }

    const assignedWorker = workOrder.assignedWorkers.find(
        worker => worker.userId.toString() === userId &&
            worker.isActive
    );

    if (!assignedWorker) {
        throw new Error('NO_ACTIVE_ASSIGNMENT');
    }

    assignedWorker.isActive = false;
    assignedWorker.endedAt = new Date();

    await workOrder.save();

    return workOrder;
};

// Sign a protocol step
exports.signProtocolStep = async (
    orderId, stepNumber, userId, comment
) => {
    const workOrder = await WorkOrder.findById(orderId);

    if (!workOrder) {
        throw new Error('WORK_ORDER_NOT_FOUND');
    }

    const isAssigned = workOrder.assignedWorkers.some(
        worker => worker.userId.toString() === userId &&
            worker.isActive
    );

    if (!isAssigned) {
        throw new Error('NO_ACTIVE_ASSIGNMENT');
    }

    if (workOrder.status !== 'inProgress') {
        throw new Error('INVALID_WORK_ORDER_STATUS');
    }

    const step = workOrder.protocolSteps.find(
        step => step.stepNumber === stepNumber
    );

    if (!step) {
        throw new Error('PROTOCOL_STEP_NOT_FOUND');
    }

    if (step.status === 'completed') {
        throw new Error('PROTOCOL_STEP_ALREADY_SIGNED');
    }

    const updatedWorkOrder = await WorkOrder.findOneAndUpdate(
        {
            _id: orderId,
            status: 'inProgress',
            assignedWorkers: {
                $elemMatch: { userId, isActive: true },
            },
            protocolSteps: {
                $elemMatch: { stepNumber, status: 'pending' },
            },
        },
        {
            $set: {
                'protocolSteps.$[step].status': 'completed',
                'protocolSteps.$[step].comment': comment || '',
                'protocolSteps.$[step].signedBy': userId,
                'protocolSteps.$[step].signedAt': new Date(),
            },
        },
        {
            returnDocument: 'after',
            runValidators: true,
            arrayFilters: [
                { 'step.stepNumber': stepNumber, 'step.status': 'pending' },
            ],
        }
    );

    if (!updatedWorkOrder) {
        throw new Error('PROTOCOL_STEP_UPDATE_CONFLICT');
    }

    return updatedWorkOrder;
};

// Update work order status
exports.updateWorkOrderStatus = async (
    orderId, status, credentials
) => {
    const session = await mongoose.startSession();

    try {
        let updatedWorkOrder;

        await session.withTransaction(async () => {
            const workOrder = await WorkOrder.findById(orderId)
                .session(session);

            if (!workOrder) {
                throw new Error('WORK_ORDER_NOT_FOUND');
            }

            const isAdmin = ['manager', 'planner']
                .includes(credentials.role);

            const isResponsible = credentials.role === 'repairer' &&
                workOrder.responsibleWorker.toString() === credentials.id &&
                workOrder.assignedWorkers.some(worker =>
                    worker.userId.toString() === credentials.id &&
                    worker.isActive
                );

            if (!isAdmin && !isResponsible) {
                throw new Error('FORBIDDEN');
            }

            const allowedTransitions = {
                planned: ['inProgress'],
                inProgress: ['reportedComplete'],
                reportedComplete: ['completed', 'returned'],
                returned: ['inProgress'],
                completed: [],
            };

            if (!allowedTransitions[workOrder.status].includes(status)) {
                throw new Error('INVALID_STATUS_TRANSITION');
            }

            // Only administrators can approve or return
            if (['completed', 'returned'].includes(status) && !isAdmin) {
                throw new Error('FORBIDDEN');
            }

            // All protocol steps must be signed
            if (['reportedComplete', 'completed'].includes(status)) {
                const allStepsSigned = workOrder.protocolSteps.every(
                    step => step.status === 'completed' &&
                        step.signedBy && step.signedAt
                );

                if (!allStepsSigned) {
                    throw new Error('UNSIGNED_PROTOCOL_STEPS');
                }
            }

            // Check for outstanding material requests
            if (['reportedComplete', 'completed'].includes(status)) {
                const outstandingMaterials = await MaterialRequest.exists({
                    workOrderId: workOrder._id,
                    $or: [
                        { approvalStatus: 'pending' },
                        {
                            approvalStatus: { $in: ['approved', 'notRequired'] },
                            deliveryStatus: { $ne: 'delivered' },
                        },
                    ],
                }).session(session);

                if (outstandingMaterials) {
                    throw new Error('OUTSTANDING_MATERIAL_REQUESTS');
                }
            }

            workOrder.status = status;
            await workOrder.save({ session });

            // Update related fault report
            if (status === 'completed') {
                const faultReport = await FaultReport.findById(
                    workOrder.faultReportId
                ).session(session);

                if (!faultReport) {
                    throw new Error('FAULT_REPORT_NOT_FOUND');
                }

                // Coordinate concurrent changes to the fault report
                await FaultReport.updateOne(
                    { _id: faultReport._id },
                    { $set: { updatedAt: new Date() } },
                    { session }
                );

                const openOrders = await WorkOrder.countDocuments({
                    faultReportId: workOrder.faultReportId,
                    status: { $ne: 'completed' },
                }).session(session);

                if (openOrders === 0) {
                    faultReport.status = 'completed';
                    await faultReport.save({ session });
                }
            }

            updatedWorkOrder = workOrder;
        });

        return updatedWorkOrder;
    } finally {
        await session.endSession();
    }
};
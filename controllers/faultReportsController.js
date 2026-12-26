const FaultReport = require('../models/faultReportsModel');
const WorkOrder = require('../models/workOrdersModel');

// Create a new fault report
exports.createFaultReport = async (request, h) => {
    try {
        // Generate report number
        const reports = await FaultReport.find({
            reportNumber: { $regex: '^FR-\\d+$' },
        }).select('reportNumber');

        const highestNumber = reports.reduce((highest, report) => {
            const number = Number(report.reportNumber.split('-')[1]);
            return Math.max(highest, number);
        }, 1000);

        const reportNumber = `FR-${highestNumber + 1}`;

        const newReport = await FaultReport.create({
            ...request.payload,
            reportNumber,
            customerId: request.auth.credentials.id,
        });

        return h.response(newReport).code(201);
    } catch (error) {
        if (error.code === 11000) {
            return h.response({
                message: 'Report number already exists'
            }).code(409);
        }

        return h.response({
            message: 'Failed to create fault report'
        }).code(500);
    }
};

// Get all fault reports
exports.getAllFaultReports = async (request, h) => {
    try {
        const { id, role } = request.auth.credentials;

        const filter = {};

        if (role === 'customer') {
            filter.customerId = id;
        }

        if (role === 'repairer') {
            const workOrders = await WorkOrder.find({
                'assignedWorkers.userId': id,
            }).select('faultReportId');

            filter._id = {
                $in: workOrders.map(order => order.faultReportId),
            };
        }

        const reports = await FaultReport.find(filter);

        return h.response(reports).code(200);
    } catch (error) {
        return h.response({
            message: 'Failed to retrieve fault reports'
        }).code(500);
    }
};

// Get fault report by ID
exports.getFaultReportById = async (request, h) => {
    try {
        const { id, role } = request.auth.credentials;

        const filter = { _id: request.params.id };

        if (role === 'customer') {
            filter.customerId = id;
        }

        if (role === 'repairer') {
            const hasAssignment = await WorkOrder.exists({
                faultReportId: request.params.id,
                'assignedWorkers.userId': id,
            });

            if (!hasAssignment) {
                return h.response({
                    message: 'Fault report not found'
                }).code(404);
            }
        }

        const report = await FaultReport.findOne(filter);

        if (!report) {
            return h.response({
                message: 'Fault report not found'
            }).code(404);
        }

        return h.response(report).code(200);
    } catch (error) {
        if (error.name === 'CastError') {
            return h.response({
                message: 'Invalid fault report ID'
            }).code(400);
        }

        return h.response({
            message: 'Failed to retrieve fault report'
        }).code(500);
    }
};

// Update fault report status by ID
exports.updateFaultReportStatusById = async (request, h) => {
    try {
        const { status } = request.payload;

        const report = await FaultReport.findById(request.params.id);

        if (!report) {
            return h.response({
                message: 'Fault report not found'
            }).code(404);
        }

        // Define allowed status transitions
        const allowedTransitions = {
            submitted: ['underReview'],
            underReview: ['rejected'],
            planned: [],
            completed: [],
            rejected: [],
        };

        if (!allowedTransitions[report.status].includes(status)) {
            return h.response({
                message: 'Invalid status transition'
            }).code(409);
        }

        const updatedReport = await FaultReport.findOneAndUpdate(
            { _id: request.params.id, status: report.status },
            {
                status,
                reviewedBy: request.auth.credentials.id,
            },
            { returnDocument: 'after', runValidators: true }
        );

        if (!updatedReport) {
            return h.response({
                message: 'Fault report status has changed'
            }).code(409);
        }

        return h.response(updatedReport).code(200);
    } catch (error) {
        if (error.name === 'CastError') {
            return h.response({
                message: 'Invalid fault report ID'
            }).code(400);
        }

        return h.response({
            message: 'Failed to update fault report status'
        }).code(500);
    }
};
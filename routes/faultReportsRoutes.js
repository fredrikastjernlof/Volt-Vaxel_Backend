const faultReportsController = require('../controllers/faultReportsController');
const faultReportsValidation = require('../validators/faultReportsValidator');

module.exports = (server) => {
    server.route([
        {
            method: 'POST',
            path: '/fault-reports',
            handler: faultReportsController.createFaultReport,
            options: {
                auth: {
                    scope: ['customer'],
                },
                validate: {
                    payload: faultReportsValidation.createFaultReportSchema,
                },
            },
        },
        {
            method: 'GET',
            path: '/fault-reports',
            handler: faultReportsController.getAllFaultReports,
            options: {
                auth: {
                    scope: ['customer', 'planner', 'manager', 'repairer'],
                },
            },
        },
        {
            method: 'GET',
            path: '/fault-reports/{id}',
            handler: faultReportsController.getFaultReportById,
            options: {
                auth: {
                    scope: ['customer', 'planner', 'manager', 'repairer'],
                },
            },
        },
        {
            method: 'PATCH',
            path: '/fault-reports/{id}/status',
            handler: faultReportsController.updateFaultReportStatusById,
            options: {
                auth: {
                    scope: ['planner', 'manager'],
                },
                validate: {
                    payload: faultReportsValidation.updateFaultReportStatusSchema,
                },
            },
        },
    ]);
};
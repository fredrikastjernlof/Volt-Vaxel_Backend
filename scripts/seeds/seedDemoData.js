require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../../config/db');
const User = require('../../models/usersModel');
const { hashPassword } = require('../../utils/passwordUtils');

const Product = require('../../models/productsModel');
const StockMovement = require('../../models/stockMovementsModel');
const stockMovementsService = require('../../services/stockMovementsService');
const FaultReport = require('../../models/faultReportsModel');
const WorkOrder = require('../../models/workOrdersModel');
const ProtocolTemplate = require('../../models/protocolTemplatesModel');
const workOrdersService = require('../../services/workOrdersService');
const MaterialRequest = require('../../models/materialRequestsModel');
const materialRequestsService = require('../../services/materialRequestsService');

// Demo users
const demoUsers = [
    { name: 'Johan Nilsson', role: 'planner' },
    { name: 'Lars Johansson', role: 'warehouse' },
    { name: 'Anna Andersson', role: 'warehouse' },
    { name: 'Erik Andersson', role: 'repairer' },
    { name: 'Elin Karlsson', role: 'repairer' },
    { name: 'Pontus Andersson', role: 'repairer' },
    { name: 'Marcus Bergström', role: 'repairer' },
    { name: 'Emma Lindqvist', role: 'repairer' },
    { name: 'Viktor Holm', role: 'repairer' },
    { name: 'Sara Ekström', role: 'repairer' },
    { name: 'Daniel Sjöberg', role: 'repairer' },
    { name: 'Maria Lindberg', role: 'customer' },
    { name: 'Anders Lindström', role: 'customer' },
];

// Initial stock quantities
const initialStock = {
    // Electrical
    'EL-1001': 2,
    'EL-1002': 1,
    'EL-1003': 6,
    'EL-1004': 64,
    'EL-1005': 55,

    // Mechanical
    'ME-1001': 2,
    'ME-1002': 10,
    'ME-1003': 0,
    'ME-1004': 3,
    'ME-1005': 4,

    // Pneumatic
    'PN-1001': 8,
    'PN-1002': 24,
    'PN-1003': 12,
    'PN-1004': 3,
    'PN-1005': 35,

    // Fasteners
    'FA-1001': 180,
    'FA-1002': 220,
    'FA-1003': 320,
    'FA-1004': 160,
    'FA-1005': 45,

    // Chemicals
    'CH-1001': 18,
    'CH-1002': 4,
    'CH-1003': 15,
    'CH-1004': 8,
    'CH-1005': 12,

    // Consumables
    'CO-1001': 16,
    'CO-1002': 24,
    'CO-1003': 85,
    'CO-1004': 450,
    'CO-1005': 25,

    // Other
    'OT-1001': 45,
    'OT-1002': 18,
    'OT-1003': 32,
    'OT-1004': 110,
    'OT-1005': 28,
};

// Demo fault reports
const demoFaultReports = [
    {
        reportNumber: 'FR-1001',
        customerEmail: 'maria.lindberg@example.com',
        locomotiveNumber: 'Rc4 1298',
        title: 'Vibrationer från traktionsmotor',
        description: 'Kraftiga vibrationer från motor 2 vid belastning.',
        status: 'underReview',
    },
    {
        reportNumber: 'FR-1002',
        customerEmail: 'anders.lindstrom@example.com',
        locomotiveNumber: 'Rd2 1088',
        title: 'Missljud från hjulaxel',
        description: 'Återkommande missljud från hjulaxel 3 under körning.',
        status: 'underReview',
    },
    {
        reportNumber: 'FR-1003',
        customerEmail: 'maria.lindberg@example.com',
        locomotiveNumber: 'Rc4 1305',
        title: 'Fel på huvudströmbrytare',
        description: 'Huvudströmbrytaren löser ut upprepade gånger.',
        status: 'underReview',
    },
    {
        reportNumber: 'FR-1004',
        customerEmail: 'anders.lindstrom@example.com',
        locomotiveNumber: 'Rc4 1290',
        title: 'Tryckluftsläckage',
        description: 'Loket tappar lufttryck vid stillastående.',
        status: 'submitted',
    },
    {
        reportNumber: 'FR-1005',
        customerEmail: 'maria.lindberg@example.com',
        locomotiveNumber: 'Rd2 1092',
        title: 'Intermittent effektbortfall',
        description: 'Loket tappar dragkraft periodvis vid acceleration.',
        status: 'underReview',
    },
];

// Demo work orders
const demoWorkOrders = [
    {
        reportNumber: 'FR-1001',
        templateName: 'Motorbyte Rc',
        description: 'Byte av traktionsmotor 2.',
        track: 1,
        responsibleEmail: 'pontus.andersson@example.com',
        workerEmails: ['erik.andersson@example.com'],
        estimatedHours: 32,
        hourlyRate: 950,
    },
    {
        reportNumber: 'FR-1002',
        templateName: 'Axelbyte Rd',
        description: 'Byte av hjulaxel 3.',
        track: 2,
        responsibleEmail: 'elin.karlsson@example.com',
        workerEmails: ['marcus.bergstrom@example.com'],
        estimatedHours: 40,
        hourlyRate: 950,
    },
    {
        reportNumber: 'FR-1003',
        templateName: 'Huvudströmbrytarbyte Rc',
        description: 'Byte av huvudströmbrytare.',
        track: 3,
        responsibleEmail: 'emma.lindqvist@example.com',
        workerEmails: ['viktor.holm@example.com'],
        estimatedHours: 24,
        hourlyRate: 950,
    },
];

// Demo material requests
const demoMaterialRequests = [
    {
        reportNumber: 'FR-1001',
        articleNumber: 'EL-1001',
        requestedByEmail: 'pontus.andersson@example.com',
        quantity: 1,
    },
    {
        reportNumber: 'FR-1001',
        articleNumber: 'PN-1002',
        requestedByEmail: 'erik.andersson@example.com',
        quantity: 2,
    },
    {
        reportNumber: 'FR-1002',
        articleNumber: 'ME-1001',
        requestedByEmail: 'elin.karlsson@example.com',
        quantity: 1,
    },
    {
        reportNumber: 'FR-1002',
        articleNumber: 'ME-1003',
        requestedByEmail: 'marcus.bergstrom@example.com',
        quantity: 2,
    },
    {
        reportNumber: 'FR-1003',
        articleNumber: 'EL-1002',
        requestedByEmail: 'emma.lindqvist@example.com',
        quantity: 1,
    },
];

// Seed demo users
const seedUsers = async () => {
    for (const user of demoUsers) {
        const email = user.name
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/\s+/g, '.') + '@example.com';

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            continue;
        }

        await User.create({
            ...user,
            email,
            passwordHash: await hashPassword(process.env.DEMO_PASSWORD),
        });

        console.log(`Created user: ${user.name}`);
    }
};

// Seed initial stock balances
const seedInitialStock = async () => {
    const warehouseUser = await User.findOne({
        email: 'lars.johansson@example.com',
        role: 'warehouse',
        isActive: true,
    });

    if (!warehouseUser) {
        throw new Error('Demo warehouse user not found');
    }

    for (const [articleNumber, quantity] of Object.entries(initialStock)) {
        const product = await Product.findOne({ articleNumber });

        if (!product) {
            throw new Error(`Product not found: ${articleNumber}`);
        }

        if (quantity === 0) {
            continue;
        }

        const existingMovement = await StockMovement.exists({
            productId: product._id,
        });

        if (existingMovement || product.quantity !== 0) {
            continue;
        }

        await stockMovementsService.createStockDelivery(
            {
                productId: product._id,
                quantity,
                note: 'Ingående lagersaldo',
            },
            warehouseUser._id
        );

        console.log(`Initial stock: ${articleNumber} - ${quantity}`);
    }
};

// Seed demo fault reports
const seedFaultReports = async () => {
    const planner = await User.findOne({
        email: 'johan.nilsson@example.com',
        role: 'planner',
        isActive: true,
    });

    if (!planner) {
        throw new Error('Demo planner not found');
    }

    for (const report of demoFaultReports) {
        const existingReport = await FaultReport.findOne({
            reportNumber: report.reportNumber,
        });

        if (existingReport) {
            continue;
        }

        const { customerEmail, ...reportData } = report;

        const customer = await User.findOne({
            email: customerEmail,
            role: 'customer',
            isActive: true,
        });

        if (!customer) {
            throw new Error(`Customer not found: ${customerEmail}`);
        }

        await FaultReport.create({
            ...reportData,
            customerId: customer._id,
            reviewedBy: report.status === 'submitted'
                ? null
                : planner._id,
        });

        console.log(`Created fault report: ${report.reportNumber}`);
    }
};

// Seed demo work orders
const seedWorkOrders = async () => {
    const planner = await User.findOne({
        email: 'johan.nilsson@example.com',
        role: 'planner',
        isActive: true,
    });

    if (!planner) {
        throw new Error('Demo planner not found');
    }

    for (const order of demoWorkOrders) {
        const faultReport = await FaultReport.findOne({
            reportNumber: order.reportNumber,
        });

        if (!faultReport) {
            throw new Error(`Fault report not found: ${order.reportNumber}`);
        }

        const existingOrder = await WorkOrder.exists({
            faultReportId: faultReport._id,
            description: order.description,
        });

        if (existingOrder) {
            continue;
        }

        const template = await ProtocolTemplate.findOne({
            name: order.templateName,
            isActive: true,
        });

        const responsible = await User.findOne({
            email: order.responsibleEmail,
            role: 'repairer',
            isActive: true,
        });

        const workers = await User.find({
            email: { $in: order.workerEmails },
            role: 'repairer',
            isActive: true,
        });

        if (!template || !responsible ||
            workers.length !== order.workerEmails.length) {
            throw new Error(`Missing work order data: ${order.reportNumber}`);
        }

        const workOrder = await workOrdersService.createWorkOrder(
            {
                faultReportId: faultReport._id.toString(),
                protocolTemplateId: template._id.toString(),
                responsibleWorker: responsible._id.toString(),
                assignedWorkers: workers.map(worker => worker._id.toString()),
                description: order.description,
                track: order.track,
                estimatedHours: order.estimatedHours,
                hourlyRate: order.hourlyRate,
            },
            planner._id
        );

        console.log(`Created work order: ${workOrder.orderNumber}`);
    }
};

// Seed demo material requests
const seedMaterialRequests = async () => {
    for (const request of demoMaterialRequests) {
        const faultReport = await FaultReport.findOne({
            reportNumber: request.reportNumber,
        });

        if (!faultReport) {
            throw new Error(`Fault report not found: ${request.reportNumber}`);
        }

        const workOrder = await WorkOrder.findOne({
            faultReportId: faultReport._id,
        });

        const product = await Product.findOne({
            articleNumber: request.articleNumber,
        });

        const worker = await User.findOne({
            email: request.requestedByEmail,
            isActive: true,
        });

        if (!workOrder || !product || !worker) {
            throw new Error(`Missing material request data: ${request.articleNumber}`);
        }

        const existingRequest = await MaterialRequest.exists({
            workOrderId: workOrder._id,
            productId: product._id,
            requestedBy: worker._id,
        });

        if (existingRequest) {
            continue;
        }

        await materialRequestsService.createMaterialRequest(
            {
                workOrderId: workOrder._id.toString(),
                productId: product._id.toString(),
                quantity: request.quantity,
            },
            worker._id.toString()
        );

        console.log(`Created material request: ${request.articleNumber}`);
    }
};

// Seed material request statuses
const seedMaterialStatuses = async () => {
    const planner = await User.findOne({
        email: 'johan.nilsson@example.com',
    });

    const warehouseUser = await User.findOne({
        email: 'lars.johansson@example.com',
    });

    if (!planner || !warehouseUser) {
        throw new Error('Demo staff not found');
    }

    const materialStatuses = [
        { articleNumber: 'EL-1001', deliveryStatus: 'delivered' },
        { articleNumber: 'PN-1002', deliveryStatus: 'delivered' },
        { articleNumber: 'ME-1001', deliveryStatus: 'onTheWay' },
        { articleNumber: 'ME-1003', deliveryStatus: 'backordered' },
    ];

    for (const item of materialStatuses) {
        const product = await Product.findOne({
            articleNumber: item.articleNumber,
        });

        if (!product) {
            throw new Error(`Product not found: ${item.articleNumber}`);
        }

        let request = await MaterialRequest.findOne({
            productId: product._id,
        });

        if (!request) {
            throw new Error(`Material request not found: ${item.articleNumber}`);
        }

        if (request.approvalStatus === 'pending') {
            request = await materialRequestsService.updateApprovalStatus(
                request._id,
                'approved',
                planner._id.toString()
            );
        }

        if (request.deliveryStatus === 'received' &&
            item.deliveryStatus === 'backordered') {

            const estimatedDeliveryDate = new Date();
            estimatedDeliveryDate.setDate(
                estimatedDeliveryDate.getDate() + 7
            );

            await materialRequestsService.updateDeliveryStatus(
                request._id,
                {
                    deliveryStatus: 'backordered',
                    estimatedDeliveryDate,
                },
                warehouseUser._id.toString()
            );
        }

        if (['onTheWay', 'delivered'].includes(item.deliveryStatus) &&
            ['received', 'backordered'].includes(request.deliveryStatus)) {

            request = await materialRequestsService.updateDeliveryStatus(
                request._id,
                { deliveryStatus: 'onTheWay' },
                warehouseUser._id.toString()
            );
        }

        if (item.deliveryStatus === 'delivered' &&
            request.deliveryStatus === 'onTheWay') {

            await materialRequestsService.updateDeliveryStatus(
                request._id,
                { deliveryStatus: 'delivered' },
                warehouseUser._id.toString()
            );
        }
    }

    console.log('Demo material statuses completed');
};

// Seed work order statuses and protocol signatures
const seedWorkOrderStatuses = async () => {
    const demoStatuses = [
        {
            reportNumber: 'FR-1001',
            signedSteps: 20,
            reportComplete: true,
        },
        {
            reportNumber: 'FR-1002',
            signedSteps: 5,
            reportComplete: false,
        },
    ];

    for (const item of demoStatuses) {
        const faultReport = await FaultReport.findOne({
            reportNumber: item.reportNumber,
        });

        if (!faultReport) {
            throw new Error(`Fault report not found: ${item.reportNumber}`);
        }

        let workOrder = await WorkOrder.findOne({
            faultReportId: faultReport._id,
        });

        if (!workOrder) {
            throw new Error(`Work order not found: ${item.reportNumber}`);
        }

        const credentials = {
            id: workOrder.responsibleWorker.toString(),
            role: 'repairer',
        };

        if (workOrder.status === 'planned') {
            workOrder = await workOrdersService.updateWorkOrderStatus(
                workOrder._id,
                'inProgress',
                credentials
            );
        }

        if (workOrder.status !== 'inProgress') {
            continue;
        }

        const workers = workOrder.assignedWorkers.filter(
            worker => worker.isActive
        );

        const steps = workOrder.protocolSteps.slice(0, item.signedSteps);

        for (const [index, step] of steps.entries()) {
            if (step.status === 'completed') {
                continue;
            }

            const worker = workers[index % workers.length];

            await workOrdersService.signProtocolStep(
                workOrder._id,
                step.stepNumber,
                worker.userId.toString(),
                'Utfört och kontrollerat.'
            );
        }

        if (item.reportComplete) {
            await workOrdersService.updateWorkOrderStatus(
                workOrder._id,
                'reportedComplete',
                credentials
            );
        }

        console.log(`Updated work order: ${workOrder.orderNumber}`);
    }
};

// Seed demo data
const seedDemoData = async () => {
    try {
        if (process.env.NODE_ENV === 'production') {
            throw new Error('Demo seeding is not allowed in production');
        }

        if (!process.env.DEMO_PASSWORD) {
            throw new Error('Missing DEMO_PASSWORD environment variable');
        }

        await connectDB();

        await seedUsers();
        await seedInitialStock();
        await seedFaultReports();
        await seedWorkOrders();
        await seedMaterialRequests();
        await seedMaterialStatuses();
        await seedWorkOrderStatuses();

        console.log('Demo data seeding completed');

    } catch (error) {
        console.error('Failed to seed demo data:', error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
};

seedDemoData();
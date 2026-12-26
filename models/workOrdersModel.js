const mongoose = require('mongoose');

// Assigned workers
const assignedWorkerSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    assignedAt: {
        type: Date,
        default: Date.now,
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    endedAt: {
        type: Date,
        default: null,
    },
}, { _id: false });

// Protocol steps
const protocolStepSchema = new mongoose.Schema({
    stepNumber: {
        type: Number,
        required: true,
        min: 1,
        validate: Number.isInteger,
    },
    description: {
        type: String,
        required: true,
        trim: true,
    },
    status: {
        type: String,
        enum: ['pending', 'completed'],
        default: 'pending',
    },
    comment: {
        type: String,
        trim: true,
    },
    signedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },
    signedAt: {
        type: Date,
        default: null,
    },
}, { _id: false });


// Work order schema
const workOrderSchema = new mongoose.Schema({
    orderNumber: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    faultReportId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FaultReport',
        required: true,
    },
    locomotiveNumber: {
        type: String,
        required: true,
        trim: true,
    },
    component: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
        required: true,
        trim: true,
    },
    track: {
        type: Number,
        enum: [1, 2, 3],
        required: true,
    },
    status: {
        type: String,
        enum: [
            'planned',
            'inProgress',
            'reportedComplete',
            'completed',
            'returned',
        ],
        default: 'planned',
    },
    responsibleWorker: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    assignedWorkers: {
        type: [assignedWorkerSchema],
        default: [],
    },
    protocolTemplateId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ProtocolTemplate',
        required: true,
    },
    protocolTemplateName: {
        type: String,
        required: true,
        trim: true,
    },
    protocolSteps: {
        type: [protocolStepSchema],
        required: true,
        validate: {
            validator: (steps) => steps.length > 0,
            message: 'At least one protocol step is required',
        },
    },
    estimatedHours: {
        type: Number,
        required: true,
        min: 0,
    },
    hourlyRate: {
        type: Number,
        required: true,
        min: 0,
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
}, { timestamps: true });

module.exports = mongoose.model('WorkOrder', workOrderSchema);
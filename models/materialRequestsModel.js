const mongoose = require('mongoose');

const materialRequestSchema = new mongoose.Schema({
    workOrderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'WorkOrder',
        required: true,
    },
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true,
    },
    quantity: {
        type: Number,
        required: true,
        min: 1,
        validate: Number.isInteger,
    },
    requestedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    approvalStatus: {
        type: String,
        enum: ['notRequired', 'pending', 'approved', 'rejected'],
        required: true,
    },
    approvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },
    approvedAt: {
        type: Date,
        default: null,
    },
    deliveryStatus: {
        type: String,
        enum: ['received', 'backordered', 'onTheWay', 'delivered'],
        default: 'received',
    },
    estimatedDeliveryDate: {
        type: Date,
        default: null,
    },
    note: {
        type: String,
        trim: true,
    },
}, {
    timestamps: true,
});

module.exports = mongoose.model(
    'MaterialRequest',
    materialRequestSchema
);
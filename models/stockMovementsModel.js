const mongoose = require('mongoose');

const stockMovementSchema = new mongoose.Schema({
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true,
    },
    type: {
        type: String,
        enum: [
            'withdrawal',
            'directWithdrawal',
            'delivery',
            'return',
            'adjustment',
        ],
        required: true,
    },
    direction: {
        type: String,
        enum: ['increase', 'decrease'],
        required: true,
    },
    quantity: {
        type: Number,
        required: true,
        min: 1,
        validate: Number.isInteger,
    },
    workOrderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'WorkOrder',
        default: null,
    },
    materialRequestId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'MaterialRequest',
        default: null,
    },
    performedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    note: {
        type: String,
        trim: true,
    },
}, {
    timestamps: {
        createdAt: true,
        updatedAt: false,
    },
});

module.exports = mongoose.model('StockMovement', stockMovementSchema);
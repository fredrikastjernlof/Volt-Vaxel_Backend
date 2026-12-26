const mongoose = require('mongoose');

const faultReportSchema = new mongoose.Schema({
    reportNumber: {
        type: String,
        required: [true, 'Report number is required'],
        unique: true,
        trim: true,
    },
    customerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Customer ID is required'],
    },
    locomotiveNumber: {
        type: String,
        required: [true, 'Locomotive number is required'],
        trim: true,
    },
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true,
    },
    description: {
        type: String,
        required: [true, 'Description is required'],
        trim: true,
    },
    status: {
        type: String,
        enum: [
            'submitted',
            'underReview',
            'planned',
            'completed',
            'rejected',
        ],
        default: 'submitted',
    },
    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },
}, { timestamps: true });

module.exports = mongoose.model('FaultReport', faultReportSchema);
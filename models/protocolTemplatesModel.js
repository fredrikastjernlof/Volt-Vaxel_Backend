const mongoose = require('mongoose');

// Protocol step schema
const stepSchema = new mongoose.Schema({
    stepNumber: {
        type: Number,
        required: [true, 'Step number is required'],
        min: [1, 'Step number must be at least 1'],
        validate: {
            validator: Number.isInteger,
            message: 'Step number must be an integer',
        },
    },
    description: {
        type: String,
        required: [true, 'Step description is required'],
        trim: true,
    },
}, { _id: false });

// Protocol Template Schema
const protocolTemplateSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Protocol template name is required'],
        trim: true,
    },
    description: {
        type: String,
        trim: true,
    },
    component: {
        type: String,
        required: [true, 'Component is required'],
        trim: true,
    },
    steps: {
        type: [stepSchema],
        required: true,
        validate: [
            {
                validator: (steps) => steps.length > 0,
                message: 'At least one step is required',
            },
            {
                validator: (steps) => {
                    const stepNumbers = steps.map(step => step.stepNumber);
                    return new Set(stepNumbers).size === steps.length;
                },
                message: 'Step numbers must be unique',
            },
        ],
    },
    isActive: {
        type: Boolean,
        default: true,
    },
}, {
    timestamps: true,
});

module.exports = mongoose.model('ProtocolTemplate', protocolTemplateSchema);
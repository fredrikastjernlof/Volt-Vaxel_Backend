const mongoose = require('mongoose');
const { categories, locations, withdrawalClasses } = require('../config/productsConstants');

// Define the product schema
const productSchema = new mongoose.Schema({
    articleNumber: {
        type: String,
        required: [true, 'Article number is required'],
        unique: true,
        trim: true,
    },
    name: {
        type: String,
        required: [true, 'Product name is required'],
        trim: true,
    },
    description: {
        type: String,
        trim: true,
    },
    imageUrl: {
        type: String,
        trim: true,
    },
    category: {
        type: String,
        enum: categories,
        required: [true, 'Category is required'],
        trim: true,
    },
    location: {
        type: String,
        enum: locations,
        required: [true, 'Location is required'],
        trim: true,
    },
    quantity: {
        type: Number,
        required: [true, 'Quantity is required'],
        min: [0, 'Quantity cannot be negative'],
        default: 0,
        validate: {
            validator: Number.isInteger,
            message: 'Quantity must be an integer',
        },
    },
    targetQuantity: {
        type: Number,
        required: [true, 'Target quantity is required'],
        min: [0, 'Target quantity cannot be negative'],
        validate: {
            validator: Number.isInteger,
            message: 'Target quantity must be an integer',
        },
    },
    withdrawalClass: {
        type: String,
        enum: withdrawalClasses,
        required: [true, 'Withdrawal class is required'],
        trim: true,
    },
    unitPrice: {
        type: Number,
        required: [true, 'Unit price is required'],
        min: [0, 'Unit price cannot be negative'],
    },
    isActive: {
        type: Boolean,
        default: true,
    },
}, { timestamps: true });

// Export the product model
module.exports = mongoose.model('Product', productSchema);
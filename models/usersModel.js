const mongoose = require('mongoose');

// Define the user schema
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true,
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        trim: true,
        lowercase: true,
        match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"],
    },
    passwordHash: {
        type: String,
        required: [true, "Password is required"],
        select: false, // Exclude passwordHash from query results by default
    },
    role: {
        type: String,
        enum: ['customer', 'planner', 'manager', 'repairer', 'warehouse'],
        required: [true, 'Role is required'],
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    deletedAt: {
        type: Date,
        default: null,
    },
    tokenVersion: {
        type: Number,
        default: 0,
    },
}, { timestamps: true });

// Export the user model
module.exports = mongoose.model('User', userSchema);

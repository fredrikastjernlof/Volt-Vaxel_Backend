const Joi = require('joi');

// Validation schema for createUser function
const createUserSchema = Joi.object({
    name: Joi.string().min(3).max(30).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(8).required(),
    role: Joi.string()
        .valid('customer', 'planner', 'manager', 'repairer', 'warehouse')
        .required(),
});

// Validation schema for updateUser function
const updateUserSchema = Joi.object({
    name: Joi.string().min(3).max(30),
    email: Joi.string().email(),
    password: Joi.string().min(8),
    role: Joi.string()
        .valid('customer', 'planner', 'manager', 'repairer', 'warehouse'),
}).or('name', 'email', 'password', 'role');

// Validation schema for updateUserStatus function
const updateUserStatusSchema = Joi.object({
    isActive: Joi.boolean().required(),
});

// Validation schema for changePassword function
const changePasswordSchema = Joi.object({
    currentPassword: Joi.string().required(),
    newPassword: Joi.string().min(8).invalid(Joi.ref('currentPassword')).required(),
    confirmPassword: Joi.string().valid(Joi.ref('newPassword')).required(),
});

module.exports = {
    createUserSchema,
    updateUserSchema,
    updateUserStatusSchema,
    changePasswordSchema,
};
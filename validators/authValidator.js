const Joi = require('joi');

// Validation schema for login function
const loginSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
});

module.exports = {
    loginSchema,
};
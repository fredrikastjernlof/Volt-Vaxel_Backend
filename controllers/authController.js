const Jwt = require('@hapi/jwt');
const User = require('../models/usersModel');
const { comparePassword } = require('../utils/passwordUtils');

// Login a user
exports.login = async (request, h) => {
    try {
        const { email, password } = request.payload;

        // Find user by email
        const user = await User.findOne({ email }).select('+passwordHash');

        if (!user || !user.isActive) {
            return h.response({ message: 'Invalid email or password' }).code(401);
        }

        // Password verification
        const isPasswordValid = await comparePassword(password, user.passwordHash);

        if (!isPasswordValid) {
            return h.response({ message: 'Invalid email or password' }).code(401);
        }

        // Generate JWT token
        const token = Jwt.token.generate(
            {
                id: user._id.toString(),
                tokenVersion: user.tokenVersion ?? 0,
            },
            {
                key: process.env.JWT_SECRET,
                algorithm: 'HS256',
            },
            {
                ttlSec: 43200,
            }
        );

        return h.response ({
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        }).code(200);

    } catch (error) {
        console.error(error);
        return h.response({ message: 'Internal Server Error' }).code(500);
    }
};
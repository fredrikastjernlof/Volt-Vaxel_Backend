const mongoose = require('mongoose');
const User = require('../models/usersModel');
const { hashPassword, comparePassword } = require('../utils/passwordUtils');

// Function to create a new user
exports.createUser = async (request, h) => {
    try {
        const { name, email, password, role } = request.payload;

        // Check if the user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return h.response({ message: 'User email already exists' }).code(409);
        }
        // Hash the password
        const passwordHash = await hashPassword(password);

        // Create a new user
        const newUser = new User({ name, email, passwordHash, role });
        await newUser.save();

        // Return the created user details (excluding passwordHash)
        return h.response({
            message: 'User created successfully',
            user: {
                _id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role,
                isActive: newUser.isActive,
            },
        }).code(201);
    } catch (error) {
        if (error.code === 11000) {
            return h.response({ message: 'User email already exists' }).code(409);
        }

        console.error(error);
        return h.response({ message: 'Internal Server Error' }).code(500);
    }
};

// Get all users
exports.getAllUsers = async (request, h) => {
    try {
        const users = await User.find({}, '-passwordHash'); // Exclude passwordHash from the response
        return h.response(users).code(200);
    } catch (error) {
        console.error(error);
        return h.response({ message: 'Internal Server Error' }).code(500);
    }
};

// Get a user by ID
exports.getUserById = async (request, h) => {
    try {
        const user = await User.findById(request.params.id, '-passwordHash');
        if (!user) {
            return h.response({ message: 'User not found' }).code(404);
        }
        return h.response(user).code(200);
    } catch (error) {
        if (error instanceof mongoose.Error.CastError) {
            return h.response({ message: 'Invalid user ID' }).code(400);
        }
        console.error(error);
        return h.response({ message: 'Internal Server Error' }).code(500);
    }
};

// Update a user by ID
exports.updateUserById = async (request, h) => {
    try {
        const { name, email, password, role } = request.payload;

        // Find user before updating
        const user = await User.findById(request.params.id);

        if (!user) {
            return h.response({ message: 'User not found' }).code(404);
        }

        // Prevent managers from changing their own role
        if (user._id.toString() === request.auth.credentials.id && role && role !== user.role) {
            return h.response({
                message: 'Cannot change your own role'
            }).code(403);
        }

        // Prevent role change of the last active manager
        if (user.role === 'manager' && user.isActive && role && role !== 'manager') {
            const activeManagers = await User.countDocuments({
                role: 'manager',
                isActive: true,
            });

            if (activeManagers <= 1) {
                return h.response({
                    message: 'Cannot change the role of the last active manager'
                }).code(409);
            }
        }

        const updateData = {};

        if (name) updateData.name = name;
        if (email) updateData.email = email;
        if (password) {
            updateData.passwordHash = await hashPassword(password);
            updateData.$inc = { tokenVersion: 1 };
        }
        if (role) updateData.role = role;

        const updatedUser = await User.findByIdAndUpdate(
            request.params.id,
            updateData,
            { returnDocument: 'after', runValidators: true }
        ).select('-passwordHash');

        if (!updatedUser) {
            return h.response({ message: 'User not found' }).code(404);
        }

        return h.response({
            message: 'User updated successfully',
            user: updatedUser,
        }).code(200);
    } catch (error) {
        if (error.code === 11000) {
            return h.response({ message: 'User email already exists' }).code(409);
        }
        if (error instanceof mongoose.Error.CastError) {
            return h.response({ message: 'Invalid user ID' }).code(400);
        }
        console.error(error);
        return h.response({ message: 'Internal Server Error' }).code(500);
    }
};

// Update user status by ID
exports.updateUserStatusById = async (request, h) => {
    try {
        const { isActive } = request.payload;

        // Prevent managers from deactivating themselves
        if (!isActive && request.params.id === request.auth.credentials.id) {
            return h.response({ message: 'Managers cannot deactivate themselves' }).code(403);
        }

        // Find user before updating status
        const user = await User.findById(request.params.id);

        if (!user) {
            return h.response({ message: 'User not found' }).code(404);
        }

        // Prevent status changes for deleted users
        if (user.deletedAt) {
            return h.response({
                message: 'Cannot change status of a deleted user'
            }).code(409);
        }

        // Prevent deactivation of the last active manager
        if (user.role === 'manager' && user.isActive && !isActive) {
            const activeManagers = await User.countDocuments({
                role: 'manager',
                isActive: true,
            });

            if (activeManagers <= 1) {
                return h.response({
                    message: 'Cannot deactivate the last active manager'
                }).code(409);
            }
        }

        const updatedUser = await User.findOneAndUpdate(
            { _id: request.params.id, deletedAt: null }, // Ensure the user is not deleted
            { isActive },
            { returnDocument: 'after', runValidators: true }
        ).select('-passwordHash');

        if (!updatedUser) {
            return h.response({ message: 'User not found' }).code(404);
        }

        return h.response({
            message: 'User status updated successfully',
            user: updatedUser,
        }).code(200);
    } catch (error) {
        if (error instanceof mongoose.Error.CastError) {
            return h.response({ message: 'Invalid user ID' }).code(400);
        }
        console.error(error);
        return h.response({ message: 'Internal Server Error' }).code(500);
    }
};

// Change own password
exports.changePassword = async (request, h) => {
    try {
        const { currentPassword, newPassword } = request.payload;
        const userId = request.auth.credentials.id;

        // Find authenticated user
        const user = await User.findById(userId).select('+passwordHash');
        if (!user || !user.isActive) {
            return h.response({ message: 'Unauthorized' }).code(401);
        }

        // Verify current password
        const isPasswordValid = await comparePassword(currentPassword, user.passwordHash);

        if (!isPasswordValid) {
            return h.response({ message: 'Incorrect current password' }).code(400);
        }

        // Hash new password and invalidate existing tokens
        user.passwordHash = await hashPassword(newPassword);
        user.tokenVersion = (user.tokenVersion ?? 0) + 1;
        await user.save();

        return h.response({ message: 'Password changed successfully' }).code(200);

    } catch (error) {
        console.error(error);
        return h.response({ message: 'Internal Server Error' }).code(500);
    }
};

// Soft delete user by ID
exports.deleteUserById = async (request, h) => {
    try {
        // Prevent managers from deleting themselves
        if (request.params.id === request.auth.credentials.id) {
            return h.response({
                message: 'Managers cannot delete themselves'
            }).code(403);
        }

        const user = await User.findById(request.params.id);

        if (!user || user.deletedAt) {
            return h.response({ message: 'User not found' }).code(404);
        }

        // Prevent deletion of the last active manager
        if (user.role === 'manager' && user.isActive) {
            const activeManagers = await User.countDocuments({
                role: 'manager',
                isActive: true,
            });

            if (activeManagers <= 1) {
                return h.response({
                    message: 'Cannot delete the last active manager'
                }).code(409);
            }
        }

        // Soft delete the user and invalidate existing tokens
        user.isActive = false;
        user.deletedAt = new Date();
        user.tokenVersion += 1;

        await user.save();

        return h.response().code(204);
    } catch (error) {
        if (error instanceof mongoose.Error.CastError) {
            return h.response({ message: 'Invalid user ID' }).code(400);
        }

        console.error(error);
        return h.response({ message: 'Internal Server Error' }).code(500);
    }
};

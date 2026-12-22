require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../../config/db');
const User = require('../../models/usersModel');
const { hashPassword } = require('../../utils/passwordUtils');

// Seed the first manager account
const seedManager = async () => {
    try {
        // Connect to the database
        await connectDB();

        // Check if a manager already exists
        const existingManager = await User.findOne({ role: 'manager' });
        if (existingManager) {
            console.log('A manager account already exists. Skipping seeding.');
            return;
        }

        if (!process.env.MANAGER_NAME || !process.env.MANAGER_EMAIL || !process.env.MANAGER_PASSWORD) {
            throw new Error('Missing manager environment variables');
        }

        // Create the manager account
        const managerData = {
            name: process.env.MANAGER_NAME,
            email: process.env.MANAGER_EMAIL,
            passwordHash: await hashPassword(process.env.MANAGER_PASSWORD),
            role: 'manager',
        };

        const manager = new User(managerData);
        await manager.save();

        console.log('Manager account seeded successfully.');
    } catch (error) {
        console.error('Error seeding manager account:', error);
        process.exitCode = 1; // Indicate failure
    } finally {
        // Close the database connection
        await mongoose.connection.close();
    }
};

// Run the seed function
seedManager();
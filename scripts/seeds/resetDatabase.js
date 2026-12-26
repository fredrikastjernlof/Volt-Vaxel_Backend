/*
WARNING: This script will reset the database and remove all uploaded product images. Use with caution.
*/

require('dotenv').config();
const mongoose = require('mongoose');
const path = require('node:path');
const fs = require('node:fs/promises');
const { execFileSync } = require('node:child_process');
const connectDB = require('../../config/db');

// Reset and seed the development database
const resetDatabase = async () => {
    try {
        if (process.env.NODE_ENV === 'production') {
            throw new Error('Database reset is not allowed in production');
        }

        if (process.env.DB_NAME !== 'voltOchVaxel') {
            throw new Error('Invalid database name');
        }

        if (!process.argv.includes('--confirm')) {
            throw new Error('Database reset requires --confirm');
        }

        await connectDB();

        if (mongoose.connection.name !== 'voltOchVaxel') {
            throw new Error('Connected to an unexpected database');
        }

        await mongoose.connection.dropDatabase();
        console.log('Database cleared successfully');

        await mongoose.disconnect();

        // Remove uploaded product images
        const uploadsPath = path.join(__dirname, '../../uploads/articles');

        await fs.mkdir(uploadsPath, { recursive: true });

        const files = await fs.readdir(uploadsPath);

        for (const file of files) {
            if (file === '.gitkeep') {
                continue;
            }

            await fs.rm(path.join(uploadsPath, file), {
                recursive: true,
                force: true,
            });
        }

        console.log('Uploaded product images cleared successfully');

        // Run seed scripts
        const seedScripts = [
            'seedManager.js',
            'seedProducts.js',
            'seedProtocolTemplates.js',
            'seedDemoData.js',
        ];

        for (const script of seedScripts) {
            execFileSync(
                process.execPath,
                [path.join(__dirname, script)],
                { stdio: 'inherit' }
            );
        }

        console.log('Database reset completed successfully');

    } catch (error) {
        console.error('Database reset failed:', error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
};

resetDatabase();
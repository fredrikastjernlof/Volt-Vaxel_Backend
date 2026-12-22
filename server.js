const Hapi = require('@hapi/hapi');
const mongoose = require('mongoose');
require('dotenv').config();

//Initialize the server
const init = async () => {
    const server = Hapi.server({
        port: process.env.PORT || 3000,
        host: process.env.HOST || 'localhost',
    });

    // Connect to MongoDB
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            dbName: process.env.DB_NAME,
        });
        console.log('Connected to MongoDB');
    } catch (error) {
        console.error('Error connecting to MongoDB:', error);
        process.exit(1); // Exit the process with an error code
    }

    server.route({
        method: 'GET',
        path: '/',
        handler: (request, h) => {
            return 'Du är ansluten till backend-servern!🚀';
        },
    });

    // Start the server
    await server.start();
    console.log(`Server running on ${server.info.uri}`);
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
    console.log(err);
    process.exit(1);
});

// Start the server
init();
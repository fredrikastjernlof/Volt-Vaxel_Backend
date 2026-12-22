const Hapi = require('@hapi/hapi');
const connectDB = require('./config/db');
require('dotenv').config();
const usersRoutes = require('./routes/usersRoutes');

//Initialize the server
const init = async () => {
    const server = Hapi.server({
        port: process.env.PORT || 3000,
        host: process.env.HOST || 'localhost',
    });

    // Connect to MongoDB
    await connectDB();

    // Register routes
    usersRoutes(server);
    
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
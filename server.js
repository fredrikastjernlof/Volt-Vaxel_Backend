const Hapi = require('@hapi/hapi');
const connectDB = require('./config/db');
require('dotenv').config();
const configureJWT = require('./auth/jwt');
const Inert = require('@hapi/inert');

const usersRoutes = require('./routes/usersRoutes');
const authRoutes = require('./routes/authRoutes');
const productsRoutes = require('./routes/productsRoutes');
const protocolTemplatesRoutes = require('./routes/protocolTemplatesRoutes');
const faultReportsRoutes = require('./routes/faultReportsRoutes');
const workOrdersRoutes = require('./routes/workOrdersRoutes');
const materialRequestsRoutes = require('./routes/materialRequestsRoutes');
const stockMovementsRoutes = require('./routes/stockMovementsRoutes');

//Initialize the server
const init = async () => {
    const server = Hapi.server({
        port: process.env.PORT || 3000,
        host: process.env.HOST || 'localhost',
        routes: {
            cors: {
                origin: [
                    'http://localhost:5173',
                    'http://localhost:4173'
                ],
            },
        },
    });

    // Connect to MongoDB
    await connectDB();

    // Configure JWT
    await configureJWT(server);

    // Register static file support
    await server.register(Inert);

    // Register routes
    usersRoutes(server);
    authRoutes(server);
    productsRoutes(server);
    protocolTemplatesRoutes(server);
    faultReportsRoutes(server);
    workOrdersRoutes(server);
    materialRequestsRoutes(server);
    stockMovementsRoutes(server);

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
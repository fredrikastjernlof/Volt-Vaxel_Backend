const Jwt = require('@hapi/jwt');
const User = require('../models/usersModel');

// Configure JWT authentication 
module.exports = async (server) => {
    await server.register(Jwt);

    server.auth.strategy('jwt', 'jwt', {
        keys: process.env.JWT_SECRET,
        verify: {
            aud: false,
            iss: false,
            sub: false,
            maxAgeSec: 43200, // Token expiration time (1 hour)
        },

        // Validate the token and check if the user exists and is active
        validate: async (artifacts, request, h) => {
            const user = await User.findById(artifacts.decoded.payload.id);

            if (!user || !user.isActive) {
                return { isValid: false };
            }

            // Reject tokens with an outdated version
            if (artifacts.decoded.payload.tokenVersion !== (user.tokenVersion ?? 0)) {
                return { isValid: false };
            }

            return {
                isValid: true,
                credentials: {
                    id: user._id.toString(),
                    role: user.role,
                    scope: [user.role],
                },
            };
        },
    });

    // Set JWT as the default authentication strategy
    server.auth.default('jwt');
};
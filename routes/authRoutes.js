const authController = require('../controllers/authController');
const authValidator = require('../validators/authValidator');

module.exports = (server) => {
    server.route([
        {
            method: 'POST',
            path: '/auth/login',
            handler: authController.login,
            options: {
                auth: false,
                validate: {
                    payload: authValidator.loginSchema,
                },
            },
        },
    ]);
};
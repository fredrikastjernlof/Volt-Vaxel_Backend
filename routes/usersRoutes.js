const usersController = require('../controllers/usersController');
const usersValidation = require('../validators/usersValidator');

module.exports = (server) => {
    server.route([
        {
            method: 'POST',
            path: '/users',
            handler: usersController.createUser,
            options: {
                auth: {
                    scope: ['manager'],
                },
                validate: {
                    payload: usersValidation.createUserSchema
                },
            },
        },
        {
            method: 'GET',
            path: '/users',
            handler: usersController.getAllUsers,
            options: {
                auth: {
                    scope: ['manager'],
                },
            },
        },
        {
            method: 'GET',
            path: '/users/{id}',
            handler: usersController.getUserById,
            options: {
                auth: {
                    scope: ['manager'],
                },
            },
        },
        {
            method: 'PATCH',
            path: '/users/{id}',
            handler: usersController.updateUserById,
            options: {
                auth: {
                    scope: ['manager'],
                },
                validate: {
                    payload: usersValidation.updateUserSchema
                },
            },
        },
        {
            method: 'PATCH',
            path: '/users/{id}/status',
            handler: usersController.updateUserStatusById,
            options: {
                auth: {
                    scope: ['manager'],
                },
                validate: {
                    payload: usersValidation.updateUserStatusSchema
                }
            }
        },
        {
            method: 'PATCH',
            path: '/users/me/password',
            handler: usersController.changePassword,
            options: {
                validate: {
                    payload: usersValidation.changePasswordSchema
                },
            },
        },
        {
            method: 'DELETE',
            path: '/users/{id}',
            handler: usersController.deleteUserById,
            options: {
                auth: {
                    scope: ['manager'],
                },
            },
        },
    ]);
};
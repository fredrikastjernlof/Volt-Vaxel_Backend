const usersController = require('../controllers/usersController');
const usersValidation = require('../validators/usersValidator');

module.exports = (server) => {
    server.route([
    {
        method: 'POST', 
        path: '/users',
        handler: usersController.createUser,
        options: {
            validate: {
                payload: usersValidation.createUserSchema
            }
        }
    },
    {
        method: 'GET',
        path: '/users',
        handler: usersController.getAllUsers
    },
    {
        method: 'GET',
        path: '/users/{id}',
        handler: usersController.getUserById
    },
    {
        method: 'PATCH',
        path: '/users/{id}',
        handler: usersController.updateUserById,
        options: {
            validate: {
                payload: usersValidation.updateUserSchema
            }
        }
    },
    {
        method: 'PATCH',
        path: '/users/{id}/status',
        handler: usersController.updateUserStatusById,
        options: {
            validate: {
                payload: usersValidation.updateUserStatusSchema
            }
        }
    },

  ]);
};
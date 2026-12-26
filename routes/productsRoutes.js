const productsController = require('../controllers/productsController');
const productsValidation = require('../validators/productsValidator');

module.exports = (server) => {
    server.route([
        {
            method: 'GET',
            path: '/products',
            handler: productsController.getAllProducts,
            options: {
                auth: {
                    scope: ['manager', 'planner', 'repairer', 'warehouse'],
                },
            },
        },
        {
            method: 'GET',
            path: '/products/{id}',
            handler: productsController.getProductById,
            options: {
                auth: {
                    scope: ['manager', 'planner', 'repairer', 'warehouse'],
                },
            },
        },
        {
            method: 'PATCH',
            path: '/products/{id}',
            handler: productsController.updateProductById,
            options: {
                auth: {
                    scope: ['warehouse'],
                },
                validate: {
                    payload: productsValidation.updateProductSchema,
                },
            },
        },
        {
            method: 'PATCH',
            path: '/products/{id}/status',
            handler: productsController.updateProductStatusById,
            options: {
                auth: {
                    scope: ['warehouse'],
                },
                validate: {
                    payload: productsValidation.updateProductStatusSchema,
                },
            },
        },
        {
            method: 'POST',
            path: '/products',
            handler: productsController.createProduct,
            options: {
                auth: {
                    scope: ['warehouse'],
                },
                validate: {
                    payload: productsValidation.createProductSchema,
                },
            },
        },
        {
            method: 'DELETE',
            path: '/products/{id}',
            handler: productsController.deleteProductById,
            options: {
                auth: {
                    scope: ['warehouse'],
                },
            },
        },
        {
            method: 'GET',
            path: '/uploads/articles/{filename}',
            options: {
                auth: false,
            },
            handler: {
                directory: {
                    path: 'uploads/articles',
                    listing: false,
                    index: false,
                },
            },
        },
        {
            method: 'POST',
            path: '/products/{id}/image',
            handler: productsController.uploadProductImage,
            options: {
                auth: {
                    scope: ['warehouse'],
                },
                payload: {
                    output: 'data',
                    parse: true,
                    multipart: true,
                    allow: 'multipart/form-data',
                    maxBytes: 5 * 1024 * 1024,
                },
            },
        },
        {
            method: 'DELETE',
            path: '/products/{id}/image',
            handler: productsController.deleteProductImage,
            options: {
                auth: {
                    scope: ['warehouse'],
                },
            },
        },
    ]);
};
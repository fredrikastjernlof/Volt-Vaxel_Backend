const Product = require('../models/productsModel');
const { categoryPrefixes } = require('../config/productsConstants');
const StockMovement = require('../models/stockMovementsModel');
const MaterialRequest = require('../models/materialRequestsModel');

// Create a new product
exports.createProduct = async (request, h) => {
    try {
        const prefix = categoryPrefixes[request.payload.category];

        // Find existing article numbers with the same prefix
        const products = await Product.find({
            articleNumber: { $regex: `^${prefix}-\\d+$` }
        }).select('articleNumber');

        // Find the highest existing sequence number
        const highestNumber = products.reduce((highest, product) => {
            const number = Number(product.articleNumber.split('-')[1]);
            return Math.max(highest, number);
        }, 1000);

        // Generate the next article number
        const articleNumber = `${prefix}-${highestNumber + 1}`;

        const product = await Product.create({
            ...request.payload,
            articleNumber,
        });

        return h.response(product).code(201);

    } catch (error) {
        if (error.code === 11000) {
            return h.response({
                message: 'Article number already exists'
            }).code(409);
        }

        return h.response({
            message: 'Failed to create product'
        }).code(500);
    }
};

// Get all products
exports.getAllProducts = async (request, h) => {
    try {
        const role = request.auth.credentials.role;

        const products = await Product.find()
            .select(role === 'repairer' ? '-unitPrice' : '');

        return h.response(products).code(200);
    } catch (error) {
        return h.response({
            message: 'Failed to retrieve products',
        }).code(500);
    }
};

// Get a product by ID
exports.getProductById = async (request, h) => {
    try {
        const role = request.auth.credentials.role;

        const product = await Product.findById(request.params.id)
            .select(role === 'repairer' ? '-unitPrice' : '');

        if (!product) {
            return h.response({
                message: 'Product not found',
            }).code(404);
        }

        return h.response(product).code(200);

    } catch (error) {
        if (error.name === 'CastError') {
            return h.response({
                message: 'Invalid product ID',
            }).code(400);
        }

        return h.response({
            message: 'Failed to retrieve product',
        }).code(500);
    }
};

// Update a product by ID
exports.updateProductById = async (request, h) => {
    try {
        const updatedProduct = await Product.findByIdAndUpdate(
            request.params.id,
            request.payload,
            { returnDocument: 'after', runValidators: true }
        );

        if (!updatedProduct) {
            return h.response({
                message: 'Product not found',
            }).code(404);
        }

        return h.response(updatedProduct).code(200);

    } catch (error) {
        if (error.name === 'CastError') {
            return h.response({
                message: 'Invalid product ID',
            }).code(400);
        }

        if (error.code === 11000) {
            return h.response({
                message: 'Article number already exists',
            }).code(409);
        }

        return h.response({
            message: 'Failed to update product',
        }).code(500);
    }
};

// Update product status by ID
exports.updateProductStatusById = async (request, h) => {
    try {
        const updatedProduct = await Product.findByIdAndUpdate(
            request.params.id,
            { isActive: request.payload.isActive },
            { returnDocument: 'after', runValidators: true }
        );

        if (!updatedProduct) {
            return h.response({
                message: 'Product not found',
            }).code(404);
        }

        return h.response(updatedProduct).code(200);

    } catch (error) {
        if (error.name === 'CastError') {
            return h.response({
                message: 'Invalid product ID',
            }).code(400);
        }

        return h.response({
            message: 'Failed to update product status',
        }).code(500);
    }
};

// Delete product by ID
exports.deleteProductById = async (request, h) => {
    try {
        const product = await Product.findById(request.params.id);

        if (!product) {
            return h.response({
                message: 'Product not found'
            }).code(404);
        }

        if (product.quantity !== 0) {
            return h.response({
                message: 'Cannot delete a product with stock remaining'
            }).code(409);
        }

        const hasStockMovements = await StockMovement.exists({
            productId: product._id,
        });

        const hasMaterialRequests = await MaterialRequest.exists({
            productId: product._id,
        });

        if (hasStockMovements || hasMaterialRequests) {
            return h.response({
                message: 'Cannot delete a product with existing references'
            }).code(409);
        }

        const deletedProduct = await Product.findOneAndDelete({
            _id: product._id,
            quantity: 0,
        });

        if (!deletedProduct) {
            return h.response({
                message: 'Product deletion conflict'
            }).code(409);
        }

        return h.response().code(204);
    } catch (error) {
        if (error.name === 'CastError') {
            return h.response({
                message: 'Invalid product ID'
            }).code(400);
        }

        console.error(error);

        return h.response({
            message: 'Failed to delete product'
        }).code(500);
    }
};
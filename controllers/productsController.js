const Product = require('../models/productsModel');

// Create a new product
exports.createProduct = async (request, h) => {
    try {
        const existingProduct = await Product.findOne({
            articleNumber: request.payload.articleNumber,
        });

        if (existingProduct) {
            return h.response({
                message: 'Article number already exists',
            }).code(409);
        }

        const product = await Product.create(request.payload);

        return h.response(product).code(201);

    } catch (error) {
        if (error.code === 11000) {
            return h.response({
                message: 'Article number already exists',
            }).code(409);
        }

        return h.response({
            message: 'Failed to create product',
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
const Product = require('../models/productsModel');
const { categoryPrefixes } = require('../config/productsConstants');
const StockMovement = require('../models/stockMovementsModel');
const MaterialRequest = require('../models/materialRequestsModel');
const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const sharp = require('sharp');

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

        await removeImageFile(deletedProduct.imageUrl);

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

// Upload a product image
exports.uploadProductImage = async (request, h) => {
    try {
        const product = await Product.findById(request.params.id);

        if (!product) {
            return h.response({ message: 'Product not found' }).code(404);
        }

        const image = request.payload?.image;

        if (!Buffer.isBuffer(image)) {
            return h.response({ message: 'Image is required' }).code(400);
        }

        const isJpeg = image.subarray(0, 3).equals(
            Buffer.from([0xff, 0xd8, 0xff])
        );

        const isPng = image.subarray(0, 8).equals(
            Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
        );

        const isWebp = image.length >= 12 &&
            image.toString('ascii', 0, 4) === 'RIFF' &&
            image.toString('ascii', 8, 12) === 'WEBP';

        if (!isJpeg && !isPng && !isWebp) {
            return h.response({
                message: 'Only JPEG, PNG and WebP images are allowed',
            }).code(400);
        }

        const filename = `${randomUUID()}.webp`;
        const filePath = path.join(
            __dirname, '../uploads/articles', filename
        );

        // Resize and optimize the product image
        await sharp(image)
            .rotate()
            .resize({
                width: 800,
                height: 800,
                fit: 'inside',
                withoutEnlargement: true,
            })
            .webp({ quality: 80 })
            .toFile(filePath);

        const previousImageUrl = product.imageUrl;

        try {
            product.imageUrl = `/uploads/articles/${filename}`;
            await product.save();
        } catch (error) {
            await fs.unlink(filePath);
            throw error;
        }

        await removeImageFile(previousImageUrl);

        return h.response(product).code(200);

    } catch (error) {
        if (error.name === 'CastError') {
            return h.response({ message: 'Invalid product ID' }).code(400);
        }

        return h.response({ message: 'Failed to upload image' }).code(500);
    }
};

// Remove a locally stored product image
const removeImageFile = async (imageUrl) => {
    if (!imageUrl || !/^\/uploads\/articles\/[a-f0-9-]{36}\.(jpg|png|webp)$/.test(imageUrl)) {
        return;
    }

    const filePath = path.join(
        __dirname,
        '../uploads/articles',
        path.basename(imageUrl)
    );

    try {
        await fs.unlink(filePath);
    } catch (error) {
        if (error.code !== 'ENOENT') {
            console.error('Failed to remove product image:', error);
        }
    }
};

// Delete a product image
exports.deleteProductImage = async (request, h) => {
    try {
        const product = await Product.findById(request.params.id);

        if (!product) {
            return h.response({ message: 'Product not found' }).code(404);
        }

        const imageUrl = product.imageUrl;

        product.imageUrl = undefined;
        await product.save();

        await removeImageFile(imageUrl);

        return h.response().code(204);

    } catch (error) {
        if (error.name === 'CastError') {
            return h.response({ message: 'Invalid product ID' }).code(400);
        }

        return h.response({
            message: 'Failed to delete product image',
        }).code(500);
    }
};
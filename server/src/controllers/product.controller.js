import catchAsyncError from "../middlewares/catchAsyncError.js";
import { ErrorHandler } from "../middlewares/error.middleware.js";
import {
    createProductService,
    getAllProductsService,
    getProductDetailsService,
    updateProductService,
    deleteProductService,
    addVariantService,
    bulkCreateProductsService,
} from "../services/product.service.js";
import { 
    createProductSchema, 
    updateProductSchema, 
    addVariantSchema,
    bulkCreateProductSchema 
} from "../validations/product.validation.js";

import { createAuditLogAdmin } from "../services/audit.service.js";

const sanitizeVariant = (variant) => {
    if (!variant) return variant;
    const cleanedVariant = { ...variant };
    if (cleanedVariant.images && Array.isArray(cleanedVariant.images)) {
        cleanedVariant.images = cleanedVariant.images.map(img => {
            const cleanedImg = {
                public_id: img.public_id,
                url: img.url
            };
            if (img._id) cleanedImg._id = img._id;
            return cleanedImg;
        });
    }
    return cleanedVariant;
};

const sanitizeVariantsData = (variants) => {
    if (!variants || !Array.isArray(variants)) return variants;
    return variants.map(sanitizeVariant);
};

export const createProduct = catchAsyncError(async (req, res, next) => {
    if (req.body.variants) {
        req.body.variants = sanitizeVariantsData(req.body.variants);
    } else if (Array.isArray(req.body)) {
        req.body = req.body.map(item => {
            if (item.variants) item.variants = sanitizeVariantsData(item.variants);
            return item;
        });
    }

    const { error } = createProductSchema.validate(req.body);
    if (error) {
        return next(new ErrorHandler(error.details[0].message, 400));
    }

    // Handle array input (bulk) at the single product endpoint
    if (Array.isArray(req.body)) {
        const productsData = req.body.map((product) => ({
            ...product,
            user: req.user.id,
        }));
        const products = await bulkCreateProductsService(productsData);
        
        await createAuditLogAdmin(req.user, "PRODUCT_BULK_CREATE", "MULTIPLE", "PRODUCT", { count: products.length }, req);

        return res.status(201).json({
            success: true,
            count: products.length,
            products,
        });
    }

    // Handle single object input
    const product = await createProductService(req.body, req.user.id);

    await createAuditLogAdmin(req.user, "PRODUCT_CREATE", product._id, "PRODUCT", { name: product.name }, req);

    res.status(201).json({
        success: true,
        product,
    });
});

export const bulkCreateProducts = catchAsyncError(async (req, res, next) => {
    if (Array.isArray(req.body)) {
        req.body = req.body.map(item => {
            if (item.variants) item.variants = sanitizeVariantsData(item.variants);
            return item;
        });
    } else if (req.body && req.body.products) {
        req.body.products = req.body.products.map(item => {
            if (item.variants) item.variants = sanitizeVariantsData(item.variants);
            return item;
        });
    }

    const { error } = bulkCreateProductSchema.validate(req.body);
    if (error) {
        return next(new ErrorHandler(error.details[0].message, 400));
    }

    const rawProducts = Array.isArray(req.body) ? req.body : req.body.products;
    const productsData = rawProducts.map((product) => ({
        ...product,
        user: req.user.id,
    }));

    const products = await bulkCreateProductsService(productsData);

    await createAuditLogAdmin(req.user, "PRODUCT_BULK_CREATE", "MULTIPLE", "PRODUCT", { count: products.length }, req);

    res.status(201).json({
        success: true,
        count: products.length,
        products,
    });
});

export const getAllProducts = catchAsyncError(async (req, res, next) => {
    const result = await getAllProductsService(req.query);

    res.status(200).json({
        success: true,
        ...result,
    });
});

export const getProductDetails = catchAsyncError(async (req, res, next) => {
    const product = await getProductDetailsService(req.params.id);

    res.status(200).json({
        success: true,
        product,
    });
});

export const updateProduct = catchAsyncError(async (req, res, next) => {
    if (req.body.variants) {
        req.body.variants = sanitizeVariantsData(req.body.variants);
    }

    const { error } = updateProductSchema.validate(req.body);
    if (error) {
        return next(new ErrorHandler(error.details[0].message, 400));
    }

    const product = await updateProductService(req.params.id, req.body);

    await createAuditLogAdmin(req.user, "PRODUCT_UPDATE", req.params.id, "PRODUCT", { name: product.name, data: req.body }, req);

    res.status(200).json({
        success: true,
        product,
    });
});

export const deleteProduct = catchAsyncError(async (req, res, next) => {
    await deleteProductService(req.params.id);

    await createAuditLogAdmin(req.user, "PRODUCT_DELETE", req.params.id, "PRODUCT", {}, req);

    res.status(200).json({
        success: true,
        message: "Product deleted successfully",
    });
});

export const addVariant = catchAsyncError(async (req, res, next) => {
    if (req.body && req.body.images) {
        req.body = sanitizeVariant(req.body);
    }

    const { error } = addVariantSchema.validate(req.body);
    if (error) {
        return next(new ErrorHandler(error.details[0].message, 400));
    }

    const product = await addVariantService(req.params.id, req.body);

    await createAuditLogAdmin(req.user, "VARIANT_ADD", req.params.id, "PRODUCT", { color: req.body.color }, req);

    res.status(200).json({
        success: true,
        message: "Variant added successfully",
        product,
    });
});

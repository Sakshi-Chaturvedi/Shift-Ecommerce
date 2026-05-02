import Product from "../models/product.model.js";
import logger from "../utils/logger.js";
import { ErrorHandler } from "../middlewares/error.middleware.js";
import { v2 as cloudinary } from "cloudinary";
import { invalidateCache } from "../utils/cache.util.js";


const invalidateProductCache = async (productId = null) => {
    try {
        await Promise.all([
            invalidateCache("products:*"),
            invalidateCache("admin:dashboard-stats"),
            invalidateCache("admin:low-stock:*")
        ]);
        if (productId) {
            await invalidateCache(`product_details:*id=${productId}*`);
        }
    } catch (err) {
        logger.error(`Cache invalidation error: ${err.message}`);
    }
};

const sanitizeVariantData = (variants) => {
    if (!variants || !Array.isArray(variants)) return variants;
    return variants.map(v => ({
        ...v,
        sku: v.sku ? v.sku.trim().toUpperCase() : undefined,
        images: v.images ? v.images.map(img => ({
            public_id: img.public_id,
            url: img.url
        })) : []
    }));
};

export const createProductService = async (productData, userId) => {
  productData.user = userId;
  if (productData.variants) {
      productData.variants = sanitizeVariantData(productData.variants);
  }
  const product = await Product.create(productData);
  await invalidateProductCache();
  return product;
};

export const bulkCreateProductsService = async (productsData) => {
  const sanitizedProducts = productsData.map(p => ({
      ...p,
      variants: sanitizeVariantData(p.variants)
  }));
  const products = await Product.insertMany(sanitizedProducts);
  await invalidateProductCache();
  return products;
};

import { getCachedData, cacheData, generateCacheKey } from "../utils/cache.util.js";

export const getAllProductsService = async (queryStr) => {
  const cacheKey = generateCacheKey("products", queryStr);
  const cachedData = await getCachedData(cacheKey);
  if (cachedData) return cachedData;

  const page = parseInt(queryStr.page) || 1;
  const limit = parseInt(queryStr.limit) || 10;
  const skip = (page - 1) * limit;

  // Build query
  const queryObj = { ...queryStr };
  const excludedFields = ["page", "sort", "limit", "keyword"];
  excludedFields.forEach((el) => delete queryObj[el]);

  const parsedQuery = {};
  
  // Logic to handle both flat 'basePrice[lte]' and nested { basePrice: { lte: ... } }
  for (const key in queryObj) {
    if (typeof queryObj[key] === 'object' && queryObj[key] !== null) {
      // It's a nested object (e.g., basePrice: { lte: '50000' })
      parsedQuery[key] = {};
      for (const op in queryObj[key]) {
        const mongoOp = ['gt', 'gte', 'lt', 'lte', 'in', 'ne'].includes(op) ? `$${op}` : op;
        parsedQuery[key][mongoOp] = queryObj[key][op];
      }
    } else if (key.includes('[') && key.endsWith(']')) {
      // It's a flat key (e.g., 'basePrice[lte]': '50000')
      const mainKey = key.split('[')[0];
      const op = key.split('[')[1].split(']')[0];
      const mongoOp = ['gt', 'gte', 'lt', 'lte', 'in', 'ne'].includes(op) ? `$${op}` : op;
      
      if (!parsedQuery[mainKey]) parsedQuery[mainKey] = {};
      parsedQuery[mainKey][mongoOp] = queryObj[key];
    } else {
      // It's a simple key
      parsedQuery[key] = queryObj[key];
    }
  }

  // Deep recursive numeric and boolean conversion for MongoDB operators
  const normalizeValues = (obj) => {
    for (const key in obj) {
      if (typeof obj[key] === 'object' && obj[key] !== null) {
        normalizeValues(obj[key]);
      } else if (typeof obj[key] === 'string') {
        // Convert numbers
        if (obj[key] !== '' && !isNaN(obj[key])) {
          obj[key] = Number(obj[key]);
        }
        // Convert booleans if needed
        if (obj[key] === 'true') obj[key] = true;
        if (obj[key] === 'false') obj[key] = false;
      }
    }
  };
  normalizeValues(parsedQuery);

  let projection = {};
  if (queryStr.keyword && queryStr.keyword.trim() !== "") {
    parsedQuery.$text = { $search: queryStr.keyword };
    projection = { score: { $meta: "textScore" } };
  }

  let query = Product.find(parsedQuery, projection).lean();

  if (queryStr.sort) {
    const sortBy = queryStr.sort.split(",").join(" ");
    query = query.sort(sortBy);
  } else if (queryStr.keyword) {
    query = query.sort({ score: { $meta: "textScore" } });
  } else {
    query = query.sort("-createdAt");
  }

  query = query.skip(skip).limit(limit);

  const [products, totalCount] = await Promise.all([
    query,
    Product.countDocuments(parsedQuery),
  ]);

  const result = {
    products,
    totalCount,
    totalPages: Math.ceil(totalCount / limit),
    page,
  };

  // Cache products for 1 minute (short TTL for catalog freshness)
  await cacheData(cacheKey, result, 60);

  return result;
};

export const getProductDetailsService = async (id) => {
  const product = await Product.findById(id).lean();
  if (!product) {
    throw new ErrorHandler("Product not found", 404);
  }

  return product;
};

export const updateProductService = async (id, updateData) => {
  const { __v, ...rest } = updateData;

  const query = { _id: id };
  // 🛡️ OPTIMISTIC CONCURRENCY CONTROL: Match the version to prevent overwriting concurrent stock changes
  if (__v !== undefined) {
    query.__v = __v;
  }

  if (rest.variants) {
      rest.variants = sanitizeVariantData(rest.variants);
  }

  const updatedProduct = await Product.findOneAndUpdate(
    query, 
    { 
      $set: rest,
      $inc: { __v: 1 } // Increment version manually on update
    }, 
    {
      new: true,
      runValidators: true,
    }
  );

  if (!updatedProduct) {
    // Check if product exists at all to differentiate between "Not Found" and "Version Conflict"
    const exists = await Product.exists({ _id: id });
    if (!exists) {
        throw new ErrorHandler("Product not found", 404);
    }
    throw new ErrorHandler("Conflict: Product was modified by another process. Please refresh and try again.", 409);
  }
  
  await invalidateProductCache(id);

  return updatedProduct;
};

export const deleteProductService = async (id) => {
  const product = await Product.findById(id);

  if (!product) {
    throw new ErrorHandler("Product not found", 404);
  }

  // 🔥 Step 1: Delete images
  if (product.variants && product.variants.length > 0) {
    for (const variant of product.variants) {
      if (variant.images && variant.images.length > 0) {
        await Promise.all(
          variant.images.map((img) => cloudinary.uploader.destroy(img.public_id)),
        );
      }
    }
  }

  // 🔥 Step 3: Delete product
  await product.deleteOne();

  await invalidateProductCache(id);
  
  return true;
};

export const addVariantService = async (id, variantData) => {
    const product = await Product.findById(id);
    if (!product) {
        throw new ErrorHandler("Product not found", 404);
    }

    const sanitized = sanitizeVariantData([variantData])[0];
    product.variants.push(sanitized);
    await product.save({ runValidators: true });
    
    await invalidateProductCache(id);
    return product;
};

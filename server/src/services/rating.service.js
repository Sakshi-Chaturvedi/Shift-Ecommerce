import mongoose from "mongoose";
import Rating from "../models/rating.model.js";
import Review from "../models/review.model.js";
import Product from "../models/product.model.js";
import { ErrorHandler } from "../middlewares/error.middleware.js";
import redisClient from "../config/redis.js";

// Helper strictly calculating averages securely via MongoDB native aggregation
export const calculateAverageRating = async (productId) => {
    console.log("[RatingService] Recalculating for Product:", productId);
    
    const stats = await Review.aggregate([
        {
            $match: { 
                product: new mongoose.Types.ObjectId(productId), 
                status: "approved" 
            },
        },
        {
            $group: {
                _id: "$product",
                averageRating: { $avg: "$rating" },
                totalRatings: { $sum: 1 },
            },
        },
    ]);

    console.log("[RatingService] Aggregation Result:", stats);

    let avg = 0;
    let total = 0;

    if (stats.length > 0) {
        avg = Math.round(stats[0].averageRating * 10) / 10;
        total = stats[0].totalRatings;
    }

    // Update BOTH new and legacy fields to ensure all UI components see the change
    await Product.findByIdAndUpdate(productId, {
        averageRating: avg,
        totalRatings: total,
        ratings: avg,          // Legacy support
        numOfReviews: total    // Legacy support
    });

    console.log(`[RatingService] Updated Product ${productId}: Avg=${avg}, Count=${total}`);

    // Invalidate Redis cache so next API call returns fresh data
    try {
        await redisClient.unlink(`product:${productId}`);
        const listKeys = await redisClient.sMembers("products_list_keys");
        if (listKeys && listKeys.length > 0) {
            await redisClient.unlink(listKeys);
            await redisClient.del("products_list_keys");
        }
    } catch (err) {
        console.error("[RatingService] Cache invalidation failed:", err.message);
    }
};

export const addOrUpdateRatingService = async (userId, productId, ratingValue, reviewText) => {
    // 1. Validate Product
    const productExists = await Product.exists({ _id: productId });
    if (!productExists) {
        throw new ErrorHandler("Product not found", 404);
    }

    // 2. Safely Upsert
    let ratingDoc = await Rating.findOne({ user: userId, product: productId });

    if (ratingDoc) {
        // UPDATE existing rating intelligently
        ratingDoc.rating = ratingValue;
        if (reviewText !== undefined) {
            ratingDoc.reviewText = reviewText;
        }
        await ratingDoc.save();
    } else {
        // CREATE cleanly
        ratingDoc = await Rating.create({
            user: userId,
            product: productId,
            rating: ratingValue,
            reviewText,
        });
    }

    // 3. Trigger robust MongoDB Pipeline Cache Update
    await calculateAverageRating(productId);

    return ratingDoc;
};

export const getProductRatingsService = async (productId) => {
    return await Rating.find({ product: productId })
        .sort({ updatedAt: -1 }) // Automatically sort latest top
        .populate("user", "name") // Lean populated
        .lean();
};

export const getRatingSummaryService = async (productId) => {
    const product = await Product.findById(productId).select("averageRating totalRatings").lean();
    
    if (!product) {
        throw new ErrorHandler("Product not found", 404);
    }

    return {
        averageRating: product.averageRating || 0,
        totalRatings: product.totalRatings || 0,
    };
};

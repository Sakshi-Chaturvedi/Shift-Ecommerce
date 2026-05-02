import Review from "../models/review.model.js";
import Product from "../models/product.model.js";
import Order from "../models/order.model.js";
import { ErrorHandler } from "../middlewares/error.middleware.js";
import { v2 as cloudinary } from "cloudinary";
import { uploadFromDisk } from "../utils/cloudinary.js";
import { addOrUpdateRatingService } from "./rating.service.js";
import { invalidateCache } from "../utils/cache.util.js";

import { ORDER_STATUS } from "../constants/orderStatus.js";

const invalidateReviewCache = async () => {
    await invalidateCache("reviews_product:*");
    await invalidateCache("reviews_all:*");
};

export const createReviewService = async (userId, reviewData, filePath) => {
    const { productId, rating, reviewText, orderId, upiId } = reviewData;
    
    // Validate order exists, is delivered, and contains the product
    const order = await Order.findOne({ _id: orderId, user: userId });
    
    if (!order) {
        throw new ErrorHandler("Order not found or does not belong to you", 404);
    }
    
    if (order.orderStatus.toLowerCase() !== ORDER_STATUS.DELIVERED) {
        throw new ErrorHandler("You can only review delivered products", 400);
    }
    
    const hasBoughtProduct = order.orderItems.some(
        (item) => item.product.toString() === productId
    );
    if (!hasBoughtProduct) {
        throw new ErrorHandler("You did not purchase this product in this order", 400);
    }
    
    // Prevent duplicate review for the same product in the same order
    const existingReview = await Review.findOne({ orderId: orderId, product: productId, user: userId });
    if (existingReview) {
        throw new ErrorHandler("You have already submitted a review for this product in this order", 400);
    }
    
    let mediaData = null;
    
    // Process video/image upload reliably from local disk
    if (filePath) {
        mediaData = await uploadFromDisk(filePath, "reviews");
    }

    const review = await Review.create({
        user: userId,
        product: productId,
        orderId,
        upiId,
        rating: Number(rating),
        comment: reviewText,
        media: mediaData,
    });
    console.log("Mongoose Saved Review:", review);

    await invalidateReviewCache();

    // Cashback review flows are now integrated with standard Product Ratings via moderation.
    return review;
};

export const getProductReviewsService = async (productId) => {
    // Only return approved reviews to the public product page
    const reviews = await Review.find({ product: productId, status: "approved" })
        .populate("user", "name avatar")
        .sort("-createdAt");
    return reviews;
};

export const getMyReviewsService = async (userId) => {
    const reviews = await Review.find({ user: userId })
        .populate("product", "name images price brand")
        .sort("-createdAt");
    return reviews;
};

// ✅ Get all approved reviews for public feed (Reviews page)
export const getAllApprovedReviewsService = async (query = {}) => {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const skip = (page - 1) * limit;

    const [reviews, totalItems] = await Promise.all([
        Review.find({ status: "approved" })
            .populate("product", "name brand images price variants")
            .populate("user", "name avatar")
            .sort("-createdAt")
            .skip(skip)
            .limit(limit),
        Review.countDocuments({ status: "approved" })
    ]);

    return {
        results: reviews,
        totalItems,
        totalPages: Math.ceil(totalItems / limit),
        currentPage: page
    };
};


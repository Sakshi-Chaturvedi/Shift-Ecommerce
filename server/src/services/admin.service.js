import User from "../models/user.model.js";
import mongoose from "mongoose";
import { createAuditLogAdmin } from "./audit.service.js";
import Product from "../models/product.model.js";
import Order from "../models/order.model.js";
import Review from "../models/review.model.js";
import Notification from "../models/notification.model.js";
import { sendCashbackEmail } from "../utils/email.js";
import { ErrorHandler } from "../middlewares/error.middleware.js";
import { calculateAverageRating } from "./rating.service.js";
import { invalidateCache } from "../utils/cache.util.js";

import { getCachedData, cacheData, generateCacheKey } from "../utils/cache.util.js";

export const getAllUsersAdmin = async (page = 1, limit = 20, search = "") => {
    const skip = (page - 1) * limit;
    let query = {};
    if (search) {
        query = {
            $or: [
                { name: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } }
            ]
        };
    }
    const [users, totalCount] = await Promise.all([
        User.find(query).skip(skip).limit(limit).lean(),
        User.countDocuments(query),
    ]);
    return { users, totalCount, totalPages: Math.ceil(totalCount / limit), page };
};

export const getDashboardStatsAdmin = async () => {
    const cacheKey = "admin:dashboard-stats";
    const cachedStats = await getCachedData(cacheKey);
    if (cachedStats) return cachedStats;

    // Run all independent queries in parallel
    const [
        revenueStats,
        activeOrders,
        totalProducts,
        registeredUsers,
        lowStockStats,
        pendingRefunds,
        pendingReviews,
        delayedOrders,
        recentActivity
    ] = await Promise.all([
        // 1. Total Revenue
        Order.aggregate([
            { $match: { paymentStatus: "paid", orderStatus: { $ne: "cancelled" } } },
            { $group: { _id: null, totalRevenue: { $sum: "$totalPrice" } } }
        ]),
        // 2. Active Orders
        Order.countDocuments({
            orderStatus: { $in: ["pending", "processing", "shipped"] }
        }),
        // 3. Metadata
        Product.countDocuments(),
        User.countDocuments(),
        // 4. Low Stock Count
        Product.aggregate([
            { $unwind: "$variants" },
            { $unwind: "$variants.sizes" },
            { $match: { "variants.sizes.stock": { $lte: 10 } } },
            { $group: { _id: "$_id" } },
            { $count: "count" }
        ]),
        // 5. Action-Needed Metrics
        Order.countDocuments({ refundStatus: { $in: ["pending", "initiated"] } }),
        Review.countDocuments({ status: "pending", "media.resource_type": "video" }),
        Order.countDocuments({ 
            orderStatus: "processing", 
            createdAt: { $lt: new Date(Date.now() - 48 * 60 * 60 * 1000) } 
        }),
        // 6. Recent Activity
        Order.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .populate("user", "name email")
            .select("orderStatus totalPrice createdAt _id")
            .lean()
    ]);

    const totalRevenue = revenueStats.length > 0 ? revenueStats[0].totalRevenue : 0;
    const lowStockCount = lowStockStats.length > 0 ? lowStockStats[0].count : 0;

    const stats = {
        totalRevenue,
        activeOrders,
        totalProducts,
        registeredUsers,
        lowStockCount,
        recentActivity,
        pendingRefunds,
        pendingReviews,
        delayedOrders
    };

    // Cache for 5 minutes
    await cacheData(cacheKey, stats, 300);

    return stats;
};

export const getAllProductsAdmin = async (params) => {
    const { page = 1, limit = 20, search = "", category, brand, stockStatus } = params;
    const limitNum = Number(limit) || 20;
    const skip = (Number(page) - 1) * limitNum;
    
    let query = {};
    
    if (search) {
        query.$or = [
            { name: { $regex: search, $options: "i" } },
            { brand: { $regex: search, $options: "i" } }
        ];
    }
    
    if (category) {
        query.category = category;
    }
    
    if (brand) {
        query.brand = { $regex: brand, $options: "i" };
    }
    
    if (stockStatus) {
        if (stockStatus === "in_stock") {
            query["variants.sizes.stock"] = { $gt: 0 };
        } else if (stockStatus === "out_of_stock") {
            query["variants.sizes.stock"] = { $not: { $gt: 0 } };
        }
    }

    const [products, totalCount] = await Promise.all([
        Product.find(query).skip(skip).limit(limitNum).lean(),
        Product.countDocuments(query),
    ]);
    return { products, totalCount, totalPages: Math.ceil(totalCount / limitNum), page: Number(page) || 1 };
};

export const getAllOrdersAdmin = async (params) => {
    const { 
        page = 1, 
        limit = 20, 
        search = "", 
        orderStatus, 
        paymentStatus, 
        startDate, 
        endDate, 
        minAmount, 
        maxAmount,
        refundStatus
    } = params;

    const skip = (page - 1) * limit;
    let query = {};
    
    // 1. Search Logic
    if (search) {
        const matchingUsers = await User.find({
            $or: [
                { name: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } }
            ]
        }).select("_id");
        
        const userIds = matchingUsers.map(u => u._id);
        
        query.$or = [{ user: { $in: userIds } }];
        
        if (mongoose.Types.ObjectId.isValid(search)) {
            query.$or.push({ _id: search });
        }
    }

    // 2. Order Status Filter
    if (orderStatus) {
        query.orderStatus = orderStatus.toLowerCase();
    }

    // 3. Payment Status Filter
    if (paymentStatus) {
        query.paymentStatus = paymentStatus.toLowerCase();
    }

    // 4. Date Range Filter
    if (startDate || endDate) {
        query.createdAt = {};
        if (startDate) query.createdAt.$gte = new Date(startDate);
        if (endDate) {
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);
            query.createdAt.$lte = end;
        }
    }

    // 5. Amount Range Filter
    if (minAmount || maxAmount) {
        query.totalPrice = {};
        if (minAmount) query.totalPrice.$gte = Number(minAmount);
        if (maxAmount) query.totalPrice.$lte = Number(maxAmount);
    }

    // 6. Refund Status Filter
    if (refundStatus && refundStatus !== 'all') {
        query.refundStatus = refundStatus;
    }

    const [orders, totalCount] = await Promise.all([
        Order.find(query).populate("user", "name email").sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
        Order.countDocuments(query),
    ]);

    const stats = await Order.aggregate([
        { $match: query },
        { $group: { _id: null, totalAmount: { $sum: "$totalPrice" } } }
    ]);
    const totalAmount = stats.length > 0 ? stats[0].totalAmount : 0;

    return { orders, totalAmount, totalCount, totalPages: Math.ceil(totalCount / limit), page };
};

import { updateOrderStatusService } from "./order.service.js";

export const updateOrderStatusAdmin = async (id, status, adminUser, req) => {
    return await updateOrderStatusService(id, status, adminUser, req);
};

import { CASHBACK_AMOUNT, REVIEW_STATUS } from "../constants/reviewConstants.js";

export const getAllReviewsAdmin = async (params) => {
    const { page = 1, limit = 20, status, paymentStatus, resourceType } = params;
    const skip = (page - 1) * limit;
    
    let query = {};
    if (status) query.status = status;
    if (paymentStatus) query.paymentStatus = paymentStatus;
    if (resourceType) query["media.resource_type"] = resourceType;

    const [reviews, totalCount] = await Promise.all([
        Review.find(query)
            .populate("user", "name email")
            .populate("product", "name")
            .populate("orderId", "_id")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),
        Review.countDocuments(query),
    ]);

    return { reviews, totalCount, totalPages: Math.ceil(totalCount / limit), page };
};

export const updateReviewStatusAdmin = async (reviewId, status, moderationNotes, adminUser, req) => {
    const session = await mongoose.startSession();
    let review;
    try {
        await session.withTransaction(async () => {
            review = await Review.findById(reviewId).session(session).populate("user", "name email");
            if (!review) throw new ErrorHandler("Review not found", 404);

            const oldStatus = review.status;
            
            // 🛡️ ATOMIC STATE TRANSITION: Only update if status hasn't changed since pre-fetch
            const updatePayload = {
                status: status,
                moderationNotes: moderationNotes,
                ...(status === REVIEW_STATUS.APPROVED ? { 
                    approvedAt: Date.now(), 
                    rejectedAt: undefined, 
                    cashbackAmount: CASHBACK_AMOUNT 
                } : {}),
                ...(status === REVIEW_STATUS.REJECTED ? { 
                    rejectedAt: Date.now(), 
                    approvedAt: undefined 
                } : {})
            };

            const updatedReview = await Review.findOneAndUpdate(
                { _id: reviewId, status: oldStatus },
                { $set: updatePayload },
                { session, new: true }
            );

            if (!updatedReview) {
                throw new ErrorHandler("Conflict: Review status was modified by another administrator. Please refresh.", 409);
            }

            review = updatedReview;

            // Notify user about status change
            if (status === REVIEW_STATUS.APPROVED) {
                await Notification.create([{
                    user: review.user,
                    message: `Your review has been approved! Cashback of ₹${CASHBACK_AMOUNT} will be sent to your UPI ID soon.`,
                    type: "cashback"
                }], { session });
            } else if (status === REVIEW_STATUS.REJECTED) {
                await Notification.create([{
                    user: review.user,
                    message: `Your review has been rejected. Reason: ${moderationNotes || "Content guidelines not met."}`,
                    type: "cashback"
                }], { session });
            }

            await createAuditLogAdmin(adminUser, "REVIEW_MODERATION", reviewId, "REVIEW", { oldStatus, newStatus: status, notes: moderationNotes }, req);
        });

        // 🔄 TRIGGER AGGREGATE UPDATE: Recalculate product rating summary
        if (review && review.product) {
            await calculateAverageRating(review.product);
        }

        // ♻️ Invalidate Caches
        await invalidateCache("reviews_product:*");
        await invalidateCache("reviews_all:*");
        await invalidateCache("admin:dashboard-stats");
    } finally {
        session.endSession();
    }
    
    return review;
};

export const markReviewAsPaidAdmin = async (reviewId, adminUser, req) => {
    const session = await mongoose.startSession();
    let review;
    try {
        await session.withTransaction(async () => {
            review = await Review.findById(reviewId).session(session).populate("user", "name email");
            if (!review) throw new ErrorHandler("Review not found", 404);

            if (review.status !== REVIEW_STATUS.APPROVED) {
                throw new ErrorHandler("Only approved reviews can be marked as paid", 400);
            }

            if (review.paymentStatus === "paid") {
                throw new ErrorHandler("Review is already marked as paid", 400);
            }

            const oldPaymentStatus = review.paymentStatus;
            
            // 🛡️ ATOMIC PAYOUT GUARD: Only mark as paid if still pending and approved
            const updatedReview = await Review.findOneAndUpdate(
                { _id: reviewId, paymentStatus: "pending", status: REVIEW_STATUS.APPROVED },
                { 
                    $set: { 
                        paymentStatus: "paid", 
                        isCashbackSent: true 
                    } 
                },
                { session, new: true }
            );

            if (!updatedReview) {
                throw new ErrorHandler("Conflict: This review was already marked as paid or its approval status changed. Please refresh.", 409);
            }

            review = updatedReview;

            // Notify user about payment
            await Notification.create([{
                user: review.user,
                message: `Cashback of ₹${CASHBACK_AMOUNT} has been sent to your UPI ID: ${review.upiId}`,
                type: "cashback"
            }], { session });

            await createAuditLogAdmin(adminUser, "REVIEW_PAYMENT_MARK_PAID", reviewId, "REVIEW", { oldPaymentStatus, newPaymentStatus: "paid" }, req);
        });
    } finally {
        session.endSession();
    }

    // Send Email outside of transaction block to avoid long-running lock
    if (review && review.user && review.user.email) {
        sendCashbackEmail(
            review.user.email,
            review.user.name,
            review.cashbackAmount || CASHBACK_AMOUNT,
            review.upiId
        ).catch(err => console.error("Email failed but continuing:", err));
    }

    return review;
};

export const deleteProductsBulkAdmin = async (ids, adminUser, req) => {
    if (!ids || !Array.isArray(ids)) throw new ErrorHandler("Invalid IDs provided", 400);
    
    // Safety check: Prevent deleting products with active/historical orders
    const linkedOrders = await Order.countDocuments({ "orderItems.product": { $in: ids } });
    if (linkedOrders > 0) {
        throw new ErrorHandler("Cannot delete products that are linked to existing orders. Please archive them instead.", 400);
    }

    const result = await Product.deleteMany({ _id: { $in: ids } });
    
    await createAuditLogAdmin(adminUser, "PRODUCT_BULK_DELETE", "MULTIPLE", "PRODUCT", { count: result.deletedCount, productIds: ids }, req);
    
    return result;
};

export const getLowStockProductsAdmin = async (threshold = 10) => {
    const cacheKey = `admin:low-stock:${threshold}`;
    const cachedData = await getCachedData(cacheKey);
    if (cachedData) return cachedData;

    const products = await Product.aggregate([
        { $unwind: "$variants" },
        { $unwind: "$variants.sizes" },
        { $match: { "variants.sizes.stock": { $lte: threshold } } },
        { 
            $group: { 
                _id: "$_id", 
                name: { $first: "$name" },
                brand: { $first: "$brand" },
                category: { $first: "$category" },
                lowStockVariants: { 
                    $push: { 
                        color: "$variants.colorName",
                        size: "$variants.sizes.size",
                        stock: "$variants.sizes.stock"
                    } 
                }
            } 
        },
        {
            $lookup: {
                from: "categories",
                localField: "category",
                foreignField: "_id",
                as: "categoryDetails"
            }
        },
        {
            $addFields: {
                category: { $arrayElemAt: ["$categoryDetails.name", 0] }
            }
        },
        { $project: { categoryDetails: 0 } },
        { $sort: { "lowStockVariants.stock": 1 } }
    ]);

    await cacheData(cacheKey, products, 300); // 5 mins
    return products;
};

export const getAnalyticsDataAdmin = async (period = 'daily') => {
    const cacheKey = `admin:analytics:${period}`;
    const cachedData = await getCachedData(cacheKey);
    if (cachedData) return cachedData;

    let daysToMatch = 30;
    if (period === 'weekly') daysToMatch = 84; 
    else if (period === 'monthly') daysToMatch = 365;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysToMatch);
    startDate.setHours(0, 0, 0, 0);

    const groupStages = {
        'daily': { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
        'weekly': { $dateToString: { format: "%Y-%U", date: "$createdAt" } },
        'monthly': { $dateToString: { format: "%Y-%m", date: "$createdAt" } }
    };

    const analytics = await Order.aggregate([
        { 
            $match: { 
                createdAt: { $gte: startDate },
                paymentStatus: "paid",
                orderStatus: { $ne: "cancelled" }
            } 
        },
        {
            $group: {
                _id: groupStages[period] || groupStages['daily'],
                revenue: { $sum: "$totalPrice" },
                orders: { $sum: 1 }
            }
        },
        { $sort: { _id: 1 } }
    ]);

    // Handle missing dates (Zero-filling)
    const result = [];
    const dataMap = new Map(analytics.map(item => [item._id, item]));

    for (let i = 0; i <= daysToMatch; i++) {
        let label;
        const d = new Date(startDate);
        
        if (period === 'daily') {
            d.setDate(d.getDate() + i);
            label = d.toISOString().split('T')[0];
        } else if (period === 'weekly') {
            d.setDate(d.getDate() + (i * 7));
            const year = d.getFullYear();
            const week = Math.ceil((((d - new Date(d.getFullYear(), 0, 1)) / 86400000) + 1) / 7);
            label = `${year}-${String(week).padStart(2, '0')}`;
        } else {
            d.setMonth(d.getMonth() + i);
            label = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        }

        if (new Date(label) > new Date() && period === 'daily') break;

        const data = dataMap.get(label);
        result.push({
            label,
            revenue: data ? data.revenue : 0,
            orders: data ? data.orders : 0
        });

        if (period === 'weekly' && result.length >= 12) break;
        if (period === 'monthly' && result.length >= 12) break;
    }

    await cacheData(cacheKey, result, 900); // 15 mins for analytics
    return result;
};

export const updateUserRoleAdmin = async (id, role, adminUser, req) => {
    if (id.toString() === adminUser._id.toString()) {
        throw new ErrorHandler("You cannot change your own administrative role. This protection is in place to prevent accidental lockout.", 400);
    }

    const validRoles = ["user", "admin"];
    if (!validRoles.includes(role)) {
        throw new ErrorHandler(`Invalid role: ${role}. Valid roles are ${validRoles.join(", ")}`, 400);
    }

    const user = await User.findById(id);
    if (!user) throw new ErrorHandler("User not found", 404);
    
    const oldRole = user.role;
    user.role = role;
    await user.save();
    
    await createAuditLogAdmin(adminUser, "ROLE_CHANGE", user._id, "USER", { oldRole, newRole: role }, req);
    
    return user;
};

export const toggleUserStatusAdmin = async (id, adminUser, req) => {
    if (id.toString() === adminUser._id.toString()) {
        throw new ErrorHandler("You cannot suspend your own administrative account.", 400);
    }

    const user = await User.findById(id);
    if (!user) throw new ErrorHandler("User not found", 404);
    
    const oldStatus = user.status;
    user.status = user.status === "active" ? "blocked" : "active";
    await user.save();
    
    await createAuditLogAdmin(adminUser, "USER_STATUS_TOGGLE", user._id, "USER", { oldStatus, newStatus: user.status }, req);
    
    return user;
};

export const deleteUserAdmin = async (id, adminUser, req) => {
    if (id.toString() === adminUser._id.toString()) {
        throw new ErrorHandler("You cannot delete your own administrative account.", 400);
    }

    const user = await User.findById(id);
    if (!user) throw new ErrorHandler("User not found", 404);
    
    const linkedOrders = await Order.countDocuments({ user: id });
    if (linkedOrders > 0) {
        throw new ErrorHandler("Cannot delete users with order history. Please block their account instead.", 400);
    }

    const deletedUser = await User.findByIdAndDelete(id);
    
    await createAuditLogAdmin(adminUser, "USER_DELETE", id, "USER", { name: user.name, email: user.email }, req);
    
    return deletedUser;
};

export const updateOrdersStatusBulkAdmin = async (ids, status, adminUser, req) => {
    if (!ids || !Array.isArray(ids)) throw new ErrorHandler("Invalid IDs provided", 400);
    status = status.toLowerCase();

    const validOrders = await Order.find({
        _id: { $in: ids },
        orderStatus: { $nin: ["delivered", "cancelled"] }
    });

    const validIds = validOrders.map(o => o._id);
    const skippedCount = ids.length - validIds.length;

    const updateData = { orderStatus: status };
    if (status === "delivered") updateData.deliveredAt = Date.now();

    const result = await Order.updateMany(
        { _id: { $in: validIds } },
        { $set: updateData }
    );

    await createAuditLogAdmin(adminUser, "ORDER_STATUS_BULK", "MULTIPLE", "ORDER", { count: result.modifiedCount, status, orderIds: validIds }, req);

    return { modifiedCount: result.modifiedCount, skippedCount };
};

export const exportProductsAdmin = async (search = "") => {
    let query = {};
    if (search) {
        query = {
            $or: [
                { name: { $regex: search, $options: "i" } },
                { brand: { $regex: search, $options: "i" } }
            ]
        };
    }
    return await Product.find(query).sort({ name: 1 }).lean();
};

export const exportOrdersAdmin = async (params) => {
    const { 
        search = "", 
        orderStatus, 
        paymentStatus, 
        startDate, 
        endDate, 
        minAmount, 
        maxAmount 
    } = params;

    let query = {};
    if (search) {
        const matchingUsers = await User.find({
            $or: [
                { name: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } }
            ]
        }).select("_id");
        const userIds = matchingUsers.map(u => u._id);
        query.$or = [{ user: { $in: userIds } }];
        if (mongoose.Types.ObjectId.isValid(search)) {
            query.$or.push({ _id: search });
        }
    }
    if (orderStatus) query.orderStatus = orderStatus.toLowerCase();
    if (paymentStatus) query.paymentStatus = paymentStatus.toLowerCase();
    if (startDate || endDate) {
        query.createdAt = {};
        if (startDate) query.createdAt.$gte = new Date(startDate);
        if (endDate) {
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);
            query.createdAt.$lte = end;
        }
    }
    if (minAmount || maxAmount) {
        query.totalPrice = {};
        if (minAmount) query.totalPrice.$gte = Number(minAmount);
        if (maxAmount) query.totalPrice.$lte = Number(maxAmount);
    }

    return await Order.find(query).populate("user", "name email").sort({ createdAt: -1 }).lean();
};

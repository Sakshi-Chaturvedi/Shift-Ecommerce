import Order from "../models/order.model.js";
import Product from "../models/product.model.js";
import Coupon from "../models/coupon.model.js";
import { ErrorHandler } from "../middlewares/error.middleware.js";
import { validateAndCalculateDiscount } from "../services/coupon.service.js";
import { createAdminNotification } from "../services/notification.service.js";
import mongoose from "mongoose";
import { invalidateCache } from "../utils/cache.util.js";

const invalidateAdminStats = async () => {
    try {
        await Promise.all([
            invalidateCache("admin:dashboard-stats"),
            invalidateCache("admin:analytics:*")
        ]);
    } catch (err) {
        console.error("Admin cache invalidation failed:", err);
    }
};

export const createOrderService = async (orderData) => {
    // 🛡️ NATIVE IDEMPOTENCY: Safely return existing Order instead of throwing errors 
    // This allows frontends to elegantly recover on duplicate identical requests.
    if (orderData.paymentInfo && orderData.paymentInfo.id) {
        const existingOrder = await Order.findOne({ "paymentInfo.id": orderData.paymentInfo.id });
        if (existingOrder) {
            console.warn(`[IDEMPOTENCY] Blocked duplicate checkout. Returning existing Order: ${existingOrder._id}`);
            return existingOrder;
        }
    }

    if (orderData.paymentStatus === "failed") {
        console.error(`[ORDER BLOCKED] Payment marked as failed. Discarding checkout payload.`);
        throw new ErrorHandler("Payment failed, cannot create order", 400);
    }

    const session = await mongoose.startSession();
    let order;

    try {
        await session.withTransaction(async () => {
            // ✅ check stock and Secure Price before creating order within session
            let realItemsPrice = 0;
            for (const item of orderData.orderItems) {
                const product = await Product.findById(item.product).session(session).lean();

                if (!product) {
                    throw new ErrorHandler("Product not found", 404);
                }

                const variant = product.variants.find(v => v._id.toString() === item.variantId.toString());
                if (!variant) throw new ErrorHandler("Variant not found", 404);

                const sizeData = variant.sizes.find(s => s.size === item.size);
                if (!sizeData) throw new ErrorHandler("Size not found", 404);

                if (sizeData.stock < item.quantity) {
                    throw new ErrorHandler(`Insufficient stock for ${product.name} (Size: ${item.size})`, 400);
                }

                // Security Override: Trust DB, not frontend
                item.price = variant.price !== undefined ? variant.price : product.basePrice;
                item.name = product.name;
                item.color = variant.colorName; // secure color too
                realItemsPrice += item.price * item.quantity;
            }

            // Security Override: Recalculate Totals securely
            orderData.itemsPrice = realItemsPrice;
            orderData.taxPrice = orderData.taxPrice || 0;
            orderData.shippingPrice = orderData.shippingPrice || 0;
            orderData.totalPrice = realItemsPrice + orderData.taxPrice + orderData.shippingPrice;

            // ✅ --- Coupon Integration Security Hook ---
            if (orderData.couponCode) {
                const coupon = await Coupon.findOne({ code: orderData.couponCode.toUpperCase() }).session(session);
                
                if (!coupon) {
                    throw new ErrorHandler("Coupon not found during order validation", 404);
                }
                
                // Safely validate the coupon but do NOT increment usage here.
                // Usage increment is deferred until payment is confirmed.
                const discount = validateAndCalculateDiscount(coupon, orderData.itemsPrice, orderData.user);
                
                orderData.discountAmount = discount;
                orderData.totalPrice = Math.max(0, orderData.totalPrice - discount);
            }

            // ✅ create order
            const newOrders = await Order.create([orderData], { session });
            order = newOrders[0];
            
            console.log(`[ORDER CREATED] ${order._id}`);

            // ✅ update stock safely inside product variants using arrayFilters
            // 🛡️ ATOMIC CONCURRENCY GUARD: Only decrement if stock is sufficient at the moment of update
            await Promise.all(
                orderData.orderItems.map(async (item) => {
                    const result = await Product.updateOne(
                        { 
                            _id: item.product,
                            "variants": {
                                $elemMatch: {
                                    "_id": new mongoose.Types.ObjectId(item.variantId),
                                    "sizes": {
                                        $elemMatch: {
                                            "size": item.size,
                                            "stock": { $gte: item.quantity }
                                        }
                                    }
                                }
                            }
                        },
                        { $inc: { "variants.$[variant].sizes.$[size].stock": -item.quantity } },
                        { 
                            session, 
                            arrayFilters: [ { "variant._id": new mongoose.Types.ObjectId(item.variantId) }, { "size.size": item.size } ] 
                        }
                    );

                    if (result.matchedCount === 0) {
                        throw new ErrorHandler(`Concurrent checkout conflict: ${item.name} (Size: ${item.size}) just went out of stock.`, 409);
                    }
                })
            );
        });
    } catch (error) {
        throw error;
    } finally {
        session.endSession();
    }

    // ✅ Notify Admin about new order
    createAdminNotification(
        "New Order Received",
        `Order #${order._id.toString().slice(-6).toUpperCase()} has been placed.`,
        "order"
    );

    // ✅ Post-Order Low Stock Checks (Reactive Alerting)
    const LOW_STOCK_THRESHOLD = 10;
    try {
        for (const item of orderData.orderItems) {
            const product = await Product.findById(item.product).lean();
            if (!product) continue;

            const variant = product.variants.find(v => v._id.toString() === item.variantId.toString());
            const sizeData = variant?.sizes.find(s => s.size === item.size);

            if (sizeData && sizeData.stock <= LOW_STOCK_THRESHOLD) {
                createAdminNotification(
                    "Low Stock Alert",
                    `${product.name} (${variant.colorName} / ${item.size}) is low in stock: ${sizeData.stock} remaining.`,
                    "inventory"
                );
            }
        }
    } catch (err) {
        console.error("[ALERT ERROR] Failed to generate low stock notification:", err);
    }

    invalidateAdminStats();

    return order;
};

import { ORDER_STATUS, PAYMENT_STATUS } from "../constants/orderStatus.js";

// ✅ get single order
export const getSingleOrderService = async (id, userId, userRole) => {
    const order = await Order.findById(id).populate("user", "name email");

    if (!order) {
        throw new ErrorHandler("Order not found", 404);
    }

    // Ownership Check: Admin can see anything, users only their own
    if (userRole !== "admin" && order.user._id.toString() !== userId.toString()) {
        throw new ErrorHandler("You are not authorized to view this order", 403);
    }

    return order;
};

// ✅ get my orders
export const myOrdersService = async (userId) => {
    return await Order.find({ user: userId });
};

// ✅ Cleanup Abandoned Pending Orders (Production Safety)
export const cleanupAbandonedOrders = async (minutesAgo = 30) => {
    const cutoff = new Date(Date.now() - minutesAgo * 60 * 1000);
    
    // Find orders that are still pending payment after the cutoff
    const abandonedOrders = await Order.find({
        paymentStatus: PAYMENT_STATUS.PENDING,
        createdAt: { $lt: cutoff }
    });

    if (abandonedOrders.length === 0) return { count: 0 };

    let restoredCount = 0;
    for (const order of abandonedOrders) {
        // Mark as failed/cancelled
        order.paymentStatus = PAYMENT_STATUS.FAILED;
        order.orderStatus = ORDER_STATUS.CANCELLED;

        // Restore Stock
        if (!order.isStockRestored) {
            for (const item of order.orderItems) {
                await Product.updateOne(
                    { _id: item.product },
                    { $inc: { "variants.$[variant].sizes.$[size].stock": item.quantity } },
                    { 
                        arrayFilters: [ { "variant._id": new mongoose.Types.ObjectId(item.variantId) }, { "size.size": item.size } ] 
                    }
                );
            }
            order.isStockRestored = true;
        }

        await order.save();
        restoredCount++;
    }

    console.log(`[CLEANUP] Successfully restored stock for ${restoredCount} abandoned orders.`);
    if (restoredCount > 0) invalidateAdminStats();
    return { count: restoredCount };
};

// ✅ Get All Orders (Admin)
export const getAllOrdersService = async () => {
    const orders = await Order.find().populate("user", "name email").sort({ createdAt: -1 });
    
    let totalAmount = 0;
    orders.forEach((order) => {
        totalAmount += order.totalPrice;
    });

    return { orders, totalAmount };
};

import { createAuditLogAdmin } from "./audit.service.js";

// ✅ Update Order Status (Admin)
export const updateOrderStatusService = async (id, status, adminUser, req) => {
    const session = await mongoose.startSession();
    let order;
    try {
        await session.withTransaction(async () => {
            order = await Order.findById(id).session(session);

            if (!order) {
                throw new ErrorHandler("Order not found", 404);
            }

            // Lifecycle Rule 1: Delivered orders cannot be changed
            if (order.orderStatus === ORDER_STATUS.DELIVERED) {
                throw new ErrorHandler("You have already delivered this order", 400);
            }

            // Lifecycle Rule 2: Cancelled orders cannot move forward
            if (order.orderStatus === ORDER_STATUS.CANCELLED) {
                throw new ErrorHandler("Cancelled orders cannot be modified", 400);
            }

            // Lifecycle Rule 3: Strict forward-only transitions for non-cancellation
            const validTransitions = {
                [ORDER_STATUS.PENDING]: [ORDER_STATUS.PROCESSING, ORDER_STATUS.SHIPPED, ORDER_STATUS.CANCELLED],
                [ORDER_STATUS.PROCESSING]: [ORDER_STATUS.SHIPPED, ORDER_STATUS.OUT_FOR_DELIVERY, ORDER_STATUS.CANCELLED],
                [ORDER_STATUS.SHIPPED]: [ORDER_STATUS.OUT_FOR_DELIVERY, ORDER_STATUS.DELIVERED, ORDER_STATUS.CANCELLED],
                [ORDER_STATUS.OUT_FOR_DELIVERY]: [ORDER_STATUS.DELIVERED, ORDER_STATUS.CANCELLED]
            };

            if (status !== ORDER_STATUS.CANCELLED && (!validTransitions[order.orderStatus] || !validTransitions[order.orderStatus].includes(status))) {
                throw new ErrorHandler(`Illegal state transition from ${order.orderStatus} to ${status}`, 400);
            }

            const oldStatus = order.orderStatus;
            
            if (status === ORDER_STATUS.CANCELLED && !order.isStockRestored) {
                for (const item of order.orderItems) {
                    await Product.updateOne(
                        { _id: item.product },
                        { $inc: { "variants.$[variant].sizes.$[size].stock": item.quantity } },
                        { 
                            session,
                            arrayFilters: [ { "variant._id": new mongoose.Types.ObjectId(item.variantId) }, { "size.size": item.size } ] 
                        }
                    );
                }
            }

            // 🛡️ OPTIMISTIC CONCURRENCY CONTROL: Atomic update matching the PRE-FETCHED status
            const updatePayload = { 
                orderStatus: status,
                ...(status === ORDER_STATUS.DELIVERED ? { deliveredAt: Date.now() } : {}),
                ...(status === ORDER_STATUS.CANCELLED ? { 
                    isStockRestored: true, 
                    refundStatus: order.paymentStatus === "paid" ? "pending" : "not required",
                    cancelledBy: "admin",
                    cancelledAt: Date.now()
                } : {})
            };

            const updatedOrder = await Order.findOneAndUpdate(
                { _id: id, orderStatus: oldStatus },
                { $set: updatePayload },
                { session, new: true }
            );

            if (!updatedOrder) {
                throw new ErrorHandler("Conflict: Order status was modified by another administrator. Please refresh the page.", 409);
            }

            order = updatedOrder;
            
            await createAuditLogAdmin(adminUser, "ORDER_STATUS_UPDATE", id, "ORDER", { oldStatus, newStatus: status }, req);

            // ✅ Notify Admin about status change
            createAdminNotification(
                "Order Status Updated",
                `Order #${order._id.toString().slice(-6).toUpperCase()} changed to ${status}.`,
                "order"
            );
        });
    } finally {
        session.endSession();
    }

    invalidateAdminStats();
    return order;
};

// ✅ Update Refund Status (Admin)
export const updateRefundStatusService = async (id, refundStatus, adminUser, req) => {
    const session = await mongoose.startSession();
    let order;
    try {
        await session.withTransaction(async () => {
            order = await Order.findById(id).session(session);

            if (!order) {
                throw new ErrorHandler("Order not found", 404);
            }

            const cleanStatus = refundStatus.toLowerCase();

            // 🛡️ FINANCIAL IDEMPOTENCY GUARD
            if (cleanStatus === "refunded" && order.refundStatus === "refunded") {
                throw new ErrorHandler("This order has already been marked as fully refunded.", 400);
            }

            // 🛡️ PAYMENT STATE GUARD
            if (order.paymentStatus !== "paid" && cleanStatus !== "not required") {
                throw new ErrorHandler("Refund actions are only permitted for confirmed paid orders to prevent financial leakage.", 400);
            }

            const oldRefundStatus = order.refundStatus;

            // 🛡️ OPTIMISTIC CONCURRENCY CONTROL: Atomic update matching pre-fetched refund state
            const updatedOrder = await Order.findOneAndUpdate(
                { _id: id, refundStatus: oldRefundStatus },
                { 
                    $set: { 
                        refundStatus: cleanStatus,
                        ...(cleanStatus === "refunded" ? { 
                            refundedAt: Date.now(),
                            refundAmount: order.refundAmount || order.totalPrice 
                        } : {})
                    } 
                },
                { session, new: true }
            );

            if (!updatedOrder) {
                throw new ErrorHandler("Conflict: Refund status was modified by another administrator. Please refresh.", 409);
            }

            order = updatedOrder;
            
            await createAuditLogAdmin(adminUser, "REFUND_STATUS_UPDATE", id, "ORDER", { oldStatus: oldRefundStatus, newStatus: cleanStatus }, req);
            
            // ✅ Notify Admin about refund change
            createAdminNotification(
                "Refund Status Updated",
                `Order #${order._id.toString().slice(-6).toUpperCase()} refund status changed to ${cleanStatus}.`,
                "order"
            );
        });
    } finally {
        session.endSession();
    }
    
    return order;
};

// ✅ Cancel Order (User)
export const cancelOrderService = async (id, userId, req, reason, comment, refundUpiId) => {
    const session = await mongoose.startSession();
    let order;
    try {
        await session.withTransaction(async () => {
            order = await Order.findById(id).session(session);

            if (!order) {
                throw new ErrorHandler("Order not found", 404);
            }

            // Validation 1: Ownership
            if (order.user.toString() !== userId.toString()) {
                throw new ErrorHandler("You are not authorized to cancel this order", 403);
            }

            // Validation 2: Idempotency (already cancelled)
            if (order.orderStatus === ORDER_STATUS.CANCELLED) {
                return; // Nothing to do
            }

            // Validation 3: Allowed Status
            if (order.orderStatus !== ORDER_STATUS.PENDING && order.orderStatus !== ORDER_STATUS.PROCESSING) {
                throw new ErrorHandler(`Orders that are ${order.orderStatus} cannot be cancelled by the user.`, 400);
            }

            // Validation 4: Reason
            if (!reason || reason.trim() === '') {
                throw new ErrorHandler("Cancellation reason is required", 400);
            }

            // Validation 5: UPI ID for prepaid orders
            if (order.paymentStatus === 'paid') {
                if (!refundUpiId || refundUpiId.trim() === '') {
                    throw new ErrorHandler("Refund UPI ID is required for prepaid orders", 400);
                }
                const upiRegex = /^[\w.-]+@[\w.-]+$/;
                if (!upiRegex.test(refundUpiId)) {
                    throw new ErrorHandler("Invalid UPI ID format. Standard format is identifier@bank (e.g. user@okaxis)", 400);
                }
            }

            // 🛡️ Stock Restoration
            if (!order.isStockRestored) {
                for (const item of order.orderItems) {
                    await Product.updateOne(
                        { _id: item.product },
                        { $inc: { "variants.$[variant].sizes.$[size].stock": item.quantity } },
                        { 
                            session,
                            arrayFilters: [ { "variant._id": new mongoose.Types.ObjectId(item.variantId) }, { "size.size": item.size } ] 
                        }
                    );
                }
            }

            // 🛡️ Atomic Update
            const newRefundStatus = order.paymentStatus === "paid" ? "pending" : "not required";
            const updatePayload = { 
                orderStatus: ORDER_STATUS.CANCELLED,
                isStockRestored: true,
                refundStatus: newRefundStatus,
                ...(order.paymentStatus === "paid" ? {
                    refundRequired: true,
                    refundTriggerSource: "user_cancelled_order",
                    refundAmount: order.totalPrice,
                    refundUpiId: refundUpiId
                } : {}),
                cancellationReason: reason,
                ...(comment ? { cancellationComment: comment } : {}),
                cancelledBy: "user",
                cancelledAt: Date.now()
            };

            const updatedOrder = await Order.findOneAndUpdate(
                { _id: id, orderStatus: order.orderStatus },
                { $set: updatePayload },
                { session, new: true }
            );

            if (!updatedOrder) {
                throw new ErrorHandler("Conflict: Order status was modified during cancellation processing. Please try again.", 409);
            }
            order = updatedOrder;

            // ✅ Notify Admin about user cancellation
            createAdminNotification(
                "Order Cancelled by User",
                `User cancelled order #${order._id.toString().slice(-6).toUpperCase()}. Reason: ${reason}. Refund status: ${newRefundStatus}.${newRefundStatus === 'pending' ? ' Action required.' : ''}`,
                "order"
            );
        });
    } finally {
        session.endSession();
    }
    return order;
};
import { ORDER_STATUS, PAYMENT_STATUS } from "../constants/orderStatus.js";
import catchAsyncError from "../middlewares/catchAsyncError.js";
import { ErrorHandler } from "../middlewares/error.middleware.js";
import Product from "../models/product.model.js";
import Order from "../models/order.model.js";
import Coupon from "../models/coupon.model.js";
import { validateAndCalculateDiscount, incrementCouponUsageService } from "../services/coupon.service.js";
import { getPaymentProvider } from "../providers/payment/payment.provider.factory.js";
import mongoose from "mongoose";

// ✅ create payment order (Razorpay)
export const createPaymentOrder = async (req, res, next) => {
    const session = await mongoose.startSession();
    try {
        const { taxPrice = 0, shippingPrice = 0, orderItems, couponCode, shippingInfo } = req.body;

        if (!shippingInfo) {
            return res.status(400).json({ success: false, message: "Shipping info is strictly required" });
        }

        // 1. Backend-side amount calculation (Security Truth)
        let realItemsPrice = 0;
        const validatedItems = [];
        
        for (const item of orderItems) {
            const product = await Product.findById(item.product);
            if (!product) {
                return res.status(404).json({ success: false, message: `Product not found: ${item.product}` });
            }

            const variant = product.variants?.find(v => v._id.toString() === item.variantId?.toString());
            if (!variant) {
                return res.status(404).json({ success: false, message: `Variant not found for product: ${product.name}` });
            }

            const sizeObj = variant.sizes?.find(s => s.size === item.size);
            if (!sizeObj) {
                return res.status(404).json({ success: false, message: `Size ${item.size} not found for variant` });
            }

            if (sizeObj.stock < item.quantity) {
                return res.status(400).json({ success: false, message: `Insufficient stock for ${product.name} (Size: ${item.size})` });
            }

            const price = variant.price !== undefined && variant.price !== null ? variant.price : product.basePrice;
            realItemsPrice += price * item.quantity;
            
            validatedItems.push({
                product: product._id,
                variantId: item.variantId,
                color: item.color,
                size: item.size,
                name: product.name,
                price: price,
                quantity: item.quantity,
                image: item.image || variant.images?.[0]?.url || product.images?.[0]?.url || "https://placeholder.com"
            });
        }

        let internalOrderId;
        let paymentResult;
        let discountAmount = 0;
        let finalAmount;

        await session.withTransaction(async () => {
            // 2. --- ATOMIC COUPON VALIDATION ---
            // Fetch fresh from DB inside transaction to check latest usedCount
            let netItemsPrice = realItemsPrice;
            if (couponCode) {
                const coupon = await Coupon.findOne({ code: couponCode.toUpperCase() }).session(session);
                if (!coupon) {
                    throw new ErrorHandler("Coupon not found", 404);
                }
                
                // This throws if limit reached or already used by user
                discountAmount = validateAndCalculateDiscount(coupon, realItemsPrice, req.user._id);
                netItemsPrice = Math.max(0, realItemsPrice - discountAmount);
            }

            const totalPrice = netItemsPrice + taxPrice + shippingPrice;

            // 3. RESERVE STOCK NOW
            for (const item of validatedItems) {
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
                    { $inc: { "variants.$[v].sizes.$[s].stock": -item.quantity } },
                    { 
                        session,
                        arrayFilters: [{ "v._id": new mongoose.Types.ObjectId(item.variantId) }, { "s.size": item.size }] 
                    }
                );

                if (result.matchedCount === 0) {
                    throw new ErrorHandler(`Concurrent checkout conflict: ${item.name} (Size: ${item.size}) just went out of stock.`, 409);
                }
            }

            // 4. Create PENDING internal record
            internalOrderId = `ORD_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
            
            // 5. Create Razorpay Order Session
            const provider = getPaymentProvider();
            paymentResult = await provider.createSession({
                totalPrice,
                orderId: internalOrderId,
                userId: req.user._id,
                email: req.user.email,
                phone: shippingInfo.phoneNo
            });

            if (!paymentResult.success) {
                throw new ErrorHandler(paymentResult.error || "Razorpay order creation failed", 502);
            }

            await Order.create([{
                shippingInfo,
                orderItems: validatedItems,
                user: req.user._id,
                couponCode: couponCode ? couponCode.toUpperCase() : undefined,
                paymentInfo: {
                    id: internalOrderId, 
                    razorpay_order_id: paymentResult.razorpayOrderId,
                    status: PAYMENT_STATUS.PENDING,
                    provider: "razorpay"
                },
                paymentStatus: PAYMENT_STATUS.PENDING,
                orderStatus: ORDER_STATUS.PENDING,
                itemsPrice: realItemsPrice,
                discountAmount,
                totalPrice,
            }], { session });

            console.log(`[ORDER CREATED] ${internalOrderId}`);
        });

        return res.status(200).json({
            success: true,
            orderId: internalOrderId,
            provider: "razorpay",
            razorpayOrderId: paymentResult.razorpayOrderId,
            amount: paymentResult.amount,
            currency: paymentResult.currency,
            key: process.env.RAZORPAY_API_KEY
        });

    } catch (error) {
        console.error("[POST /api/v1/payment/order] Order Creation Error:", error);
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Failed to create payment order due to an internal error."
        });
    } finally {
        session.endSession();
    }
};

// ✅ verify + update order (Razorpay Signature Verification)
export const verifyPayment = catchAsyncError(async (req, res, next) => {
    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return next(new ErrorHandler("Missing required Razorpay verification fields", 400));
    }

    const provider = getPaymentProvider();
    const isValid = provider.verifySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature);

    if (!isValid) {
        return next(new ErrorHandler("Invalid payment signature", 400));
    }

    const order = await Order.findOne({ "paymentInfo.id": orderId });
    if (!order) return next(new ErrorHandler("Internal order not found", 404));

    // Idempotency: skip if already paid
    if (order.paymentStatus === PAYMENT_STATUS.PAID) {
        return res.status(200).json({ success: true, message: "Payment already verified", order });
    }

    const session = await mongoose.startSession();
    try {
        await session.withTransaction(async () => {
            order.paymentStatus = PAYMENT_STATUS.PAID;
            order.orderStatus = ORDER_STATUS.PROCESSING;
            order.paymentInfo.status = PAYMENT_STATUS.PAID;
            order.paymentInfo.razorpay_payment_id = razorpay_payment_id;
            order.paymentInfo.razorpay_signature = razorpay_signature;
            order.paidAt = Date.now();
            await order.save({ session });

            // 🎟️ --- NEW COUPON PERSISTENCE HOOK ---
            if (order.couponCode) {
                console.log(`[COUPON] Finalizing usage for: ${order.couponCode} (User: ${order.user})`);
                await incrementCouponUsageService(order.couponCode, order.user, session);
            }
        });
    } catch (error) {
        console.error(`[VERIFY ERROR] Transaction failed for Order ${orderId}:`, error);
        return next(new ErrorHandler(error.message || "Failed to finalize payment and coupon usage", 500));
    } finally {
        session.endSession();
    }

    console.log(`[VERIFY SUCCESS] Order Paid: ${orderId}`);

    res.status(200).json({
        success: true,
        message: "Payment verified successfully",
        order
    });
});

// ✅ handle payment failure (explicitly)
export const handlePaymentFailure = catchAsyncError(async (req, res, next) => {
    const { orderId } = req.body;
    if (!orderId) {
        return next(new ErrorHandler("Order ID is required", 400));
    }

    const session = await mongoose.startSession();
    try {
        await session.withTransaction(async () => {
            const order = await Order.findOne({ "paymentInfo.id": orderId }).session(session);
            
            if (order && order.paymentStatus === PAYMENT_STATUS.PENDING) {
                // 🛡️ IDEMPOTENCY GUARD: Only restore if not already restored
                if (order.isStockRestored) {
                    console.log(`[PAYMENT FAILED] Stock already restored for Order: ${orderId}`);
                    return;
                }

                order.paymentStatus = PAYMENT_STATUS.FAILED;
                order.orderStatus = ORDER_STATUS.CANCELLED;
                order.paymentInfo.status = PAYMENT_STATUS.FAILED;
                order.isStockRestored = true;
                await order.save({ session });

                // Restore stock
                for (const item of order.orderItems) {
                    await Product.updateOne(
                        { _id: item.product },
                        { $inc: { "variants.$[v].sizes.$[s].stock": item.quantity } },
                        { 
                            session,
                            arrayFilters: [{ "v._id": new mongoose.Types.ObjectId(item.variantId) }, { "s.size": item.size }] 
                        }
                    );
                }
                console.log(`[PAYMENT FAILED] Stock restored for Order: ${orderId}`);
            }
        });
    } catch (error) {
        console.error(`[FAILURE HANDLER ERROR] Order ${orderId}:`, error);
        return next(new ErrorHandler(error.message || "Failed to handle payment failure", 500));
    } finally {
        session.endSession();
    }

    res.status(200).json({ success: true, message: "Order marked as failed and stock restored" });
});

// ✅ send key to frontend
export const getRazorpayApiKey = catchAsyncError(async (req, res) => {
    res.status(200).json({
        success: true,
        razorpayApiKey: process.env.RAZORPAY_API_KEY,
    });
});
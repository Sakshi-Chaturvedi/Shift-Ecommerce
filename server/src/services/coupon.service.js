import Coupon from "../models/coupon.model.js";
import { ErrorHandler } from "../middlewares/error.middleware.js";
import { createAuditLogAdmin } from "./audit.service.js";
import { invalidateCache } from "../utils/cache.util.js";

const invalidateCouponCache = async () => {
    await invalidateCache("coupons_user:*");
    await invalidateCache("coupons_admin:*");
};

// Pure function helper allowing us to execute exactly 6 logic gates securely
export const validateAndCalculateDiscount = (coupon, cartTotal, userId) => {
    // 1. Check active status
    if (!coupon.isActive) {
        throw new ErrorHandler("Coupon is currently inactive", 400);
    }
    
    // 2. Check Expiry
    if (new Date(coupon.expiryDate) < new Date()) {
        throw new ErrorHandler("Coupon has expired", 400);
    }

    // 3. Check Minimum Order Value
    if (cartTotal < coupon.minOrderValue) {
        throw new ErrorHandler(`Minimum order value to apply this coupon is ₹${coupon.minOrderValue}`, 400);
    }

    // 4. Check Usage Limits
    if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
        throw new ErrorHandler("Coupon usage limit has been reached", 400);
    }

    // 5. Check if user already used it
    const alreadyUsed = coupon.usedBy.some((id) => id.toString() === userId.toString());
    if (alreadyUsed) {
        throw new ErrorHandler("You have already used this coupon code", 400);
    }

    // 6. Math Engine: Calculate Final Discount
    let discount = 0;
    if (coupon.discountType === "flat") {
        discount = coupon.discountValue;
    } else if (coupon.discountType === "percentage") {
        discount = (cartTotal * coupon.discountValue) / 100;
        if (coupon.maxDiscount && discount > coupon.maxDiscount) {
            discount = coupon.maxDiscount;
        }
    }

    // Double check sanity: Never allow negative costs
    if (discount > cartTotal) {
        discount = cartTotal;
    }

    return discount;
};

// Admin Services
export const createCouponService = async (couponData, adminUser, req) => {
    const existing = await Coupon.findOne({ code: couponData.code.toUpperCase() });
    if (existing) throw new ErrorHandler("Coupon code already exists", 400);

    const coupon = await Coupon.create(couponData);
    
    await createAuditLogAdmin(adminUser, "COUPON_CREATE", coupon._id, "COUPON", { code: coupon.code, discount: coupon.discountValue }, req);
    
    await invalidateCouponCache();

    return coupon;
};

export const getAllCouponsService = async (isAdmin = false) => {
    const query = isAdmin ? {} : { isActive: true, expiryDate: { $gt: new Date() } };
    return await Coupon.find(query).sort({ createdAt: -1 }).lean();
};

export const toggleCouponService = async (couponId, adminUser, req) => {
    const coupon = await Coupon.findById(couponId);
    if (!coupon) throw new ErrorHandler("Coupon not found", 404);

    const oldStatus = coupon.isActive;
    coupon.isActive = !coupon.isActive;
    await coupon.save();
    
    await createAuditLogAdmin(adminUser, "COUPON_TOGGLE", couponId, "COUPON", { oldStatus, newStatus: coupon.isActive, code: coupon.code }, req);
    
    await invalidateCouponCache();

    return coupon;
};

export const updateCouponService = async (id, updateData, adminUser, req) => {
    const coupon = await Coupon.findByIdAndUpdate(id, updateData, {
        new: true,
        runValidators: true,
    });
    if (!coupon) throw new ErrorHandler("Coupon not found", 404);
    
    await createAuditLogAdmin(adminUser, "COUPON_UPDATE", id, "COUPON", { code: coupon.code, updates: updateData }, req);
    
    await invalidateCouponCache();

    return coupon;
};

export const deleteCouponService = async (id, adminUser, req) => {
    const coupon = await Coupon.findByIdAndDelete(id);
    if (!coupon) throw new ErrorHandler("Coupon not found", 404);
    
    await createAuditLogAdmin(adminUser, "COUPON_DELETE", id, "COUPON", { code: coupon?.code }, req);
    
    await invalidateCouponCache();

    return coupon;
};

/**
 * Atomically increments the usage count of a coupon and tracks the user.
 * This should be called ONLY after successful payment.
 */
export const incrementCouponUsageService = async (code, userId, session = null) => {
    const query = {
        code: code.toUpperCase(),
        isActive: true,
        expiryDate: { $gt: new Date() },
        $or: [
            { usageLimit: 0 }, // Unlimited
            { $expr: { $lt: ["$usedCount", "$usageLimit"] } }
        ]
    };

    const update = {
        $inc: { usedCount: 1 },
        $addToSet: { usedBy: userId }
    };

    const options = { new: true };
    if (session) options.session = session;

    const updatedCoupon = await Coupon.findOneAndUpdate(query, update, options);

    if (!updatedCoupon) {
        // Find why it failed to give a better error message
        const coupon = await Coupon.findOne({ code: code.toUpperCase() });
        if (!coupon) throw new ErrorHandler("Coupon not found", 404);
        if (!coupon.isActive) throw new ErrorHandler("Coupon is no longer active", 400);
        if (new Date(coupon.expiryDate) < new Date()) throw new ErrorHandler("Coupon has expired", 400);
        if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
            throw new ErrorHandler("Coupon usage limit reached between checkout and payment", 400);
        }
        throw new ErrorHandler("Failed to process coupon usage", 400);
    }

    await invalidateCouponCache();
    return updatedCoupon;
};

// User Service
export const applyCouponService = async (code, cartTotal, userId) => {
    const coupon = await Coupon.findOne({ code: code.toUpperCase() });
    if (!coupon) throw new ErrorHandler("Invalid coupon code", 404);

    const discountAmount = validateAndCalculateDiscount(coupon, cartTotal, userId);

    return {
        discount: discountAmount,
        finalAmount: cartTotal - discountAmount,
    };
};

import catchAsyncError from "../middlewares/catchAsyncError.js";
import { ErrorHandler } from "../middlewares/error.middleware.js";
import {
    createCouponService,
    getAllCouponsService,
    toggleCouponService,
    applyCouponService,
    updateCouponService,
    deleteCouponService
} from "../services/coupon.service.js";

// Admin: Update Coupon
export const updateCoupon = catchAsyncError(async (req, res, next) => {
    const { id } = req.params;
    const coupon = await updateCouponService(id, req.body, req.user, req);

    res.status(200).json({
        success: true,
        message: "Coupon updated successfully",
        data: coupon
    });
});

// Admin: Delete Coupon
export const deleteCoupon = catchAsyncError(async (req, res, next) => {
    const { id } = req.params;
    await deleteCouponService(id, req.user, req);

    res.status(200).json({
        success: true,
        message: "Coupon deleted successfully"
    });
});

// Admin: Create Coupon
export const createCoupon = catchAsyncError(async (req, res, next) => {
    const { code, discountType, discountValue, minOrderValue, maxDiscount, usageLimit, expiryDate } = req.body;

    if (!code || !discountType || !discountValue || !expiryDate) {
        return next(new ErrorHandler("Please provide code, discountType, discountValue, and expiryDate", 400));
    }

    const coupon = await createCouponService({
        code,
        discountType,
        discountValue,
        minOrderValue,
        maxDiscount,
        usageLimit,
        expiryDate
    }, req.user, req);

    res.status(201).json({
        success: true,
        message: "Coupon created successfully",
        data: coupon
    });
});

// Admin: Get All
export const getAllCoupons = catchAsyncError(async (req, res, next) => {
    const isAdmin = req.user.role === "admin";
    const coupons = await getAllCouponsService(isAdmin);

    res.status(200).json({
        success: true,
        message: "Coupons fetched successfully",
        data: coupons
    });
});

// Admin: Toggle
export const toggleCoupon = catchAsyncError(async (req, res, next) => {
    const { id } = req.params;
    if (!id) return next(new ErrorHandler("Coupon ID is required", 400));

    const coupon = await toggleCouponService(id, req.user, req);

    res.status(200).json({
        success: true,
        message: `Coupon is now ${coupon.isActive ? 'Active' : 'Inactive'}`,
        data: coupon
    });
});

// User: Apply Coupon (Purely for cart validation view)
export const applyCoupon = catchAsyncError(async (req, res, next) => {
    const { code, cartTotal } = req.body;

    if (!code || !cartTotal) {
        return next(new ErrorHandler("Please provide a valid code and cartTotal", 400));
    }

    const result = await applyCouponService(code, cartTotal, req.user.id);

    res.status(200).json({
        success: true,
        message: "Coupon applied successfully",
        data: result
    });
});

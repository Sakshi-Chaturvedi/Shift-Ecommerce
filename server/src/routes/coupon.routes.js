import express from "express";
import { isAuthenticatedUser, authorizeRoles } from "../middlewares/auth.middleware.js";
import { cacheMiddleware } from "../middlewares/cache.middleware.js";
import { couponLimiter } from "../middlewares/rateLimit.middleware.js";
import {
    createCoupon,
    getAllCoupons,
    toggleCoupon,
    applyCoupon,
    updateCoupon,
    deleteCoupon
} from "../controllers/coupon.controller.js";

const router = express.Router();

// User Routes
router.get("/active", isAuthenticatedUser, cacheMiddleware("coupons_user", 300), getAllCoupons); // Reuse but logic handles safety
router.post("/apply-coupon", isAuthenticatedUser, couponLimiter, applyCoupon);

// Admin Routes protected by strong role validations
router.post("/admin/coupons", isAuthenticatedUser, authorizeRoles("admin"), createCoupon);
router.get("/admin/coupons", isAuthenticatedUser, authorizeRoles("admin"), cacheMiddleware("coupons_admin", 60), getAllCoupons);
router.patch("/admin/coupons/:id/toggle", isAuthenticatedUser, authorizeRoles("admin"), toggleCoupon);
router.patch("/admin/coupons/:id", isAuthenticatedUser, authorizeRoles("admin"), updateCoupon);
router.delete("/admin/coupons/:id", isAuthenticatedUser, authorizeRoles("admin"), deleteCoupon);

export default router;

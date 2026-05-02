import express from "express";
import {
    getSingleOrder,
    myOrders,
    getAllOrders,
    updateOrderStatus,
    updateRefundStatus,
    getUserOrders,
    cancelOrder,
} from "../controllers/order.controller.js";
import { isAuthenticatedUser, authorizeRoles } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.use(isAuthenticatedUser);

router.get("/order/:id", getSingleOrder);
router.get("/orders/me", myOrders);
router.put("/order/:id/cancel", cancelOrder);

// Admin Routes
router.get("/admin/orders", authorizeRoles("admin"), getAllOrders);
router.put("/admin/order/:id", authorizeRoles("admin"), updateOrderStatus);
router.put("/admin/order/:id/refund", authorizeRoles("admin"), updateRefundStatus);
router.get("/admin/user/:id/orders", authorizeRoles("admin"), getUserOrders);

export default router;
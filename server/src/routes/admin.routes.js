import express from "express";
import { 
    getAllUsers, 
    getAllProducts, 
    getAllOrders, 
    updateOrderStatus, 
    getAllReviews,
    updateReviewStatus,
    markReviewAsPaid,
    cleanupOrders,
    getDashboardStats,
    deleteProductsBulk,
    updateOrdersStatusBulk,
    getAnalytics,
    updateUserRole,
    toggleUserStatus,
    deleteUser,
    getAuditLogs,
    exportProductsCSV,
    exportOrdersCSV,
    getLowStockProducts
} from "../controllers/admin.controller.js";

import { getAdminNotifications, markAsRead } from "../controllers/notification.controller.js";
import { isAuthenticatedUser, authorizeRoles } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.use(isAuthenticatedUser, authorizeRoles("admin"));

router.get("/dashboard-stats", getDashboardStats);
router.get("/analytics", getAnalytics);
router.get("/audit-logs", getAuditLogs);
router.get("/users", getAllUsers);
router.patch("/user/:id/role", updateUserRole);
router.patch("/user/:id/status", toggleUserStatus);
router.delete("/user/:id", deleteUser);
router.get("/products", getAllProducts);
router.get("/products/export", exportProductsCSV);
router.get("/products/low-stock", getLowStockProducts);
router.get("/orders", getAllOrders);
router.get("/orders/export", exportOrdersCSV);
router.post("/orders/cleanup", cleanupOrders);
router.put("/order/:id/status", updateOrderStatus);
router.delete("/products/bulk", deleteProductsBulk);
router.put("/orders/bulk-status", updateOrdersStatusBulk);
router.get("/reviews", getAllReviews);
router.put("/review/:id/status", updateReviewStatus);
router.put("/review/:id/pay", markReviewAsPaid);



// Notification Routes
router.get("/notifications", getAdminNotifications);
router.patch("/notifications/:id/read", markAsRead);


export default router;

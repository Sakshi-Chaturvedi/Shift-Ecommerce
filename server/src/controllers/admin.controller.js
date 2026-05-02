import catchAsyncError from "../middlewares/catchAsyncError.js";
import { 
    getAllUsersAdmin, 
    getAllProductsAdmin, 
    getAllOrdersAdmin, 
    updateOrderStatusAdmin, 
    getAllReviewsAdmin,
    updateReviewStatusAdmin,
    markReviewAsPaidAdmin,
    getDashboardStatsAdmin,
    deleteProductsBulkAdmin,
    updateOrdersStatusBulkAdmin,
    getAnalyticsDataAdmin,
    updateUserRoleAdmin,
    toggleUserStatusAdmin,
    deleteUserAdmin,
    exportProductsAdmin,
    exportOrdersAdmin,
    getLowStockProductsAdmin
} from "../services/admin.service.js";
import { cleanupAbandonedOrders } from "../services/order.service.js";
import mongoose from "mongoose";

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

export const getAllUsers = catchAsyncError(async (req, res) => {
    const { page, limit, search } = req.query;
    const result = await getAllUsersAdmin(Number(page), Number(limit), search);
    res.status(200).json({ success: true, ...result });
});

export const getDashboardStats = catchAsyncError(async (req, res) => {
    const stats = await getDashboardStatsAdmin();
    res.status(200).json({ success: true, ...stats });
});

export const getAllProducts = catchAsyncError(async (req, res) => {
    const result = await getAllProductsAdmin(req.query);
    res.status(200).json({ success: true, ...result });
});

export const getAllOrders = catchAsyncError(async (req, res) => {
    const { 
        page, 
        limit, 
        search, 
        orderStatus, 
        paymentStatus, 
        startDate, 
        endDate, 
        minAmount, 
        maxAmount 
    } = req.query;

    const result = await getAllOrdersAdmin({
        page: Number(page),
        limit: Number(limit),
        search,
        orderStatus,
        paymentStatus,
        startDate,
        endDate,
        minAmount,
        maxAmount
    });
    res.status(200).json({ success: true, ...result });
});

export const updateOrderStatus = catchAsyncError(async (req, res, next) => {
    if (!isValidId(req.params.id)) return next(new ErrorHandler("Invalid Order ID", 400));
    const order = await updateOrderStatusAdmin(req.params.id, req.body.status, req.user, req);
    res.status(200).json({ success: true, message: "Order updated", data: order });
});

export const getAllReviews = catchAsyncError(async (req, res) => {
    const { page, limit, status, paymentStatus, resourceType } = req.query;
    const result = await getAllReviewsAdmin({
        page: Number(page),
        limit: Number(limit),
        status,
        paymentStatus,
        resourceType: resourceType || "video" // Default to video for this dashboard
    });
    res.status(200).json({ success: true, ...result });
});

export const updateReviewStatus = catchAsyncError(async (req, res, next) => {
    if (!isValidId(req.params.id)) return next(new ErrorHandler("Invalid Review ID", 400));
    const { status, moderationNotes } = req.body;
    const review = await updateReviewStatusAdmin(req.params.id, status, moderationNotes, req.user, req);
    res.status(200).json({ 
        success: true, 
        message: `Review ${status} successfully`, 
        data: review 
    });
});

export const markReviewAsPaid = catchAsyncError(async (req, res, next) => {
    if (!isValidId(req.params.id)) return next(new ErrorHandler("Invalid Review ID", 400));
    const review = await markReviewAsPaidAdmin(req.params.id, req.user, req);
    res.status(200).json({ 
        success: true, 
        message: "Review marked as paid successfully", 
        data: review 
    });
});

export const cleanupOrders = catchAsyncError(async (req, res) => {
    const { minutes } = req.query;
    const result = await cleanupAbandonedOrders(minutes ? Number(minutes) : 30);
    res.status(200).json({ 
        success: true, 
        message: `Restored stock for ${result.count} abandoned orders`, 
        data: result 
    });
});

export const deleteProductsBulk = catchAsyncError(async (req, res, next) => {
    const { ids } = req.body;
    if (!ids || !Array.isArray(ids) || !ids.every(isValidId)) {
        return next(new ErrorHandler("Invalid Product IDs provided", 400));
    }
    await deleteProductsBulkAdmin(ids, req.user, req);
    res.status(200).json({ success: true, message: "Products deleted successfully" });
});

export const updateOrdersStatusBulk = catchAsyncError(async (req, res, next) => {
    const { ids, status } = req.body;
    if (!ids || !Array.isArray(ids) || !ids.every(isValidId)) {
        return next(new ErrorHandler("Invalid Order IDs provided", 400));
    }
    const result = await updateOrdersStatusBulkAdmin(ids, status, req.user, req);
    res.status(200).json({ 
        success: true, 
        message: `Updated status for ${result.modifiedCount} orders`,
        skippedCount: result.skippedCount 
    });
});
export const getAnalytics = catchAsyncError(async (req, res) => {
    const { period } = req.query;
    const data = await getAnalyticsDataAdmin(period);
    res.status(200).json({ success: true, data });
});

import { getAuditLogsAdmin } from "../services/audit.service.js";

export const getAuditLogs = catchAsyncError(async (req, res) => {
    const { page, limit, action, entityType, admin } = req.query;
    const result = await getAuditLogsAdmin(Number(page), Number(limit), { action, entityType, admin });
    res.status(200).json({ success: true, ...result });
});

export const updateUserRole = catchAsyncError(async (req, res, next) => {
    if (!isValidId(req.params.id)) return next(new ErrorHandler("Invalid User ID", 400));
    const { role } = req.body;
    await updateUserRoleAdmin(req.params.id, role, req.user, req);
    res.status(200).json({ success: true, message: "User role updated successfully" });
});

export const toggleUserStatus = catchAsyncError(async (req, res, next) => {
    if (!isValidId(req.params.id)) return next(new ErrorHandler("Invalid User ID", 400));
    await toggleUserStatusAdmin(req.params.id, req.user, req);
    res.status(200).json({ success: true, message: "User status updated successfully" });
});

export const deleteUser = catchAsyncError(async (req, res, next) => {
    if (!isValidId(req.params.id)) return next(new ErrorHandler("Invalid User ID", 400));
    await deleteUserAdmin(req.params.id, req.user, req);
    res.status(200).json({ success: true, message: "User deleted successfully" });
});

export const exportProductsCSV = catchAsyncError(async (req, res) => {
    const products = await exportProductsAdmin(req.query.search);
    
    let csv = "ID,Name,Brand,Category,Price,Inventory,Status\n";
    products.forEach(p => {
        csv += `${p._id},"${p.name}","${p.brand || ''}","${p.category || ''}",${p.price},${p.stock || 0},${p.stock > 0 ? 'Active' : 'Out of Stock'}\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=products.csv');
    res.status(200).send(csv);
});

export const exportOrdersCSV = catchAsyncError(async (req, res) => {
    const orders = await exportOrdersAdmin(req.query);
    
    let csv = "Order ID,Customer Name,Customer Email,Date,Total,Status,Payment\n";
    orders.forEach(o => {
        const userName = o.user?.name?.replace(/"/g, '""') || 'N/A';
        const userEmail = o.user?.email || 'N/A';
        const date = new Date(o.createdAt).toLocaleDateString();
        csv += `${o._id},"${userName}","${userEmail}",${date},${o.totalPrice},${o.orderStatus},${o.paymentStatus}\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=orders.csv');
    res.status(200).send(csv);
});

export const getLowStockProducts = catchAsyncError(async (req, res) => {
    const { threshold } = req.query;
    const products = await getLowStockProductsAdmin(threshold ? Number(threshold) : 10);
    res.status(200).json({ success: true, products });
});

import catchAsyncError from "../middlewares/catchAsyncError.js";
import {
    getSingleOrderService,
    myOrdersService,
    getAllOrdersService,
    updateOrderStatusService,
    updateRefundStatusService,
    cancelOrderService,
} from "../services/order.service.js";

// ✅ Get Single Order
export const getSingleOrder = catchAsyncError(async (req, res) => {
    const order = await getSingleOrderService(req.params.id, req.user.id, req.user.role);

    res.status(200).json({
        success: true,
        order,
    });
});

// ✅ Get All Orders (Admin)
export const getAllOrders = catchAsyncError(async (req, res) => {
    const { orders, totalAmount } = await getAllOrdersService();

    res.status(200).json({
        success: true,
        totalAmount,
        orders,
    });
});

// ✅ Update Order Status (Admin)
export const updateOrderStatus = catchAsyncError(async (req, res) => {
    const order = await updateOrderStatusService(req.params.id, req.body.orderStatus, req.user, req);

    res.status(200).json({
        success: true,
        message: "Order status updated successfully",
        order,
    });
});

// ✅ Update Refund Status (Admin)
export const updateRefundStatus = catchAsyncError(async (req, res) => {
    const { refundStatus } = req.body;
    const order = await updateRefundStatusService(req.params.id, refundStatus, req.user, req);

    res.status(200).json({
        success: true,
        message: "Refund status updated successfully",
        order,
    });
});

// ✅ Get All Orders for a specific User (Admin)
export const getUserOrders = catchAsyncError(async (req, res) => {
    const orders = await myOrdersService(req.params.id);

    res.status(200).json({
        success: true,
        orders,
    });
});

// ✅ Get Logged-in User Orders
export const myOrders = catchAsyncError(async (req, res) => {
    const orders = await myOrdersService(req.user.id);

    res.status(200).json({
        success: true,
        orders,
    });
});

// ✅ Cancel Order (User)
export const cancelOrder = catchAsyncError(async (req, res) => {
    const { reason, comment, refundUpiId } = req.body;
    const order = await cancelOrderService(req.params.id, req.user.id, req, reason, comment, refundUpiId);

    res.status(200).json({
        success: true,
        message: "Order cancelled successfully",
        order,
    });
});
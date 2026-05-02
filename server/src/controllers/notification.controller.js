import catchAsyncError from "../middlewares/catchAsyncError.js";
import Notification from "../models/notification.model.js";
import { ErrorHandler } from "../middlewares/error.middleware.js";

// ✅ Get Admin Notifications
export const getAdminNotifications = catchAsyncError(async (req, res, next) => {
    const notifications = await Notification.find({ isAdmin: true }).sort({ createdAt: -1 }).limit(20);

    const unreadCount = await Notification.countDocuments({ isAdmin: true, isRead: false });

    res.status(200).json({
        success: true,
        notifications,
        unreadCount,
    });
});

// ✅ Mark Notification as Read
export const markAsRead = catchAsyncError(async (req, res, next) => {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
        return next(new ErrorHandler("Notification not found", 404));
    }

    notification.isRead = true;
    await notification.save();

    res.status(200).json({
        success: true,
        message: "Notification marked as read",
    });
});

import Notification from "../models/notification.model.js";

/**
 * Create a new notification
 * @param {Object} data - { user, title, message, type, isAdmin }
 */
export const createNotification = async (data) => {
    try {
        return await Notification.create(data);
    } catch (error) {
        console.error("[NOTIFICATION SERVICE] Failed to create notification:", error);
    }
};

/**
 * Create a specialized admin notification
 * @param {String} title
 * @param {String} message
 * @param {String} type - 'order', 'user', 'system'
 */
export const createAdminNotification = async (title, message, type = "system") => {
    return await createNotification({
        title,
        message,
        type,
        isAdmin: true,
    });
};

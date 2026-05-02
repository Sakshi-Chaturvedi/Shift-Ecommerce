import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.ObjectId,
            ref: "User",
            required: function () {
                return !this.isAdmin;
            },
        },
        title: {
            type: String,
        },
        message: {
            type: String,
            required: true,
        },
        type: {
            type: String,
            default: "system",
        },
        isAdmin: {
            type: Boolean,
            default: false,
        },
        isRead: {
            type: Boolean,
            default: false,
        },
    },
    { timestamps: true }
);

export default mongoose.model("Notification", notificationSchema);

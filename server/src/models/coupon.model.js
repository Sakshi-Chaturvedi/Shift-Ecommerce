import mongoose from "mongoose";

const couponSchema = new mongoose.Schema(
    {
        code: {
            type: String,
            required: [true, "Please enter coupon code"],
            unique: true,
            uppercase: true,
            trim: true,
            index: true,
        },
        discountType: {
            type: String,
            enum: ["flat", "percentage"],
            required: true,
        },
        discountValue: {
            type: Number,
            required: [true, "Please enter discount value"],
        },
        minOrderValue: {
            type: Number,
            default: 0,
        },
        maxDiscount: {
            type: Number, // Only applicable for percentage discounts
        },
        usageLimit: {
            type: Number,
            default: 0, // 0 implies unlimited
        },
        usedCount: {
            type: Number,
            default: 0,
        },
        usedBy: [
            {
                type: mongoose.Schema.ObjectId,
                ref: "User",
            },
        ],
        expiryDate: {
            type: Date,
            required: true,
            index: true,
        },
        isActive: {
            type: Boolean,
            default: true,
            index: true,
        },
    },
    { timestamps: true }
);

export default mongoose.model("Coupon", couponSchema);

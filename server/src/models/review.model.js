import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.ObjectId,
        ref: "User",
        required: true,
    },
    product: {
        type: mongoose.Schema.ObjectId,
        ref: "Product",
        required: true,
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5,
    },
    comment: {
        type: String,
        required: true,
    },
    orderId: {
        type: mongoose.Schema.ObjectId,
        ref: "Order",
        required: true,
    },
    upiId: {
        type: String,
        required: true,
    },
    cashbackAmount: {
        type: Number,
        default: 50,
    },
    isCashbackSent: {
        type: Boolean,
        default: false,
    },
    paymentStatus: {
        type: String,
        enum: ["pending", "paid"],
        default: "pending",
    },
    status: {
        type: String,
        enum: ["pending", "approved", "rejected"],
        default: "pending",
    },
    approvedAt: {
        type: Date,
    },
    rejectedAt: {
        type: Date,
    },
    moderationNotes: {
        type: String,
    },
    media: {
        public_id: { type: String },
        url: { type: String },
        resource_type: { type: String }, // 'image' or 'video'
    },
}, { timestamps: true });

// Optimized Indexes for Paginated Retrieval
reviewSchema.index({ status: 1, createdAt: -1 });
reviewSchema.index({ product: 1, status: 1, createdAt: -1 });

export default mongoose.model("Review", reviewSchema);

import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
    shippingInfo: {
        address: { type: String, required: true },
        city: { type: String, required: true },
        state: { type: String, required: true },
        country: { type: String, required: true },
        pinCode: { type: Number, required: true },
        phoneNo: { type: Number, required: true },
    },
    orderItems: [
        {
            name: { type: String, required: true },
            price: { type: Number, required: true },
            quantity: { type: Number, required: true },
            image: { type: String, required: true },
            product: {
                type: mongoose.Schema.ObjectId,
                ref: "Product",
                required: true,
            },
            variantId: {
                type: mongoose.Schema.ObjectId,
                required: true,
            },
            color: {
                type: String,
                required: true,
            },
            size: {
                type: String,
                required: true,
            },
        },
    ],
    user: {
        type: mongoose.Schema.ObjectId,
        ref: "User",
        required: true,
    },
    paymentInfo: {
        id: { type: String, required: true, unique: true }, // Internal Order ID
        razorpay_order_id: { type: String },
        razorpay_payment_id: { type: String },
        razorpay_signature: { type: String },
        status: { type: String, required: true },
        provider: { type: String, required: true, default: "razorpay" }
    },
    paymentStatus: {
        type: String,
        enum: ["pending", "paid", "failed"],
        default: "pending"
    },
    refundStatus: {
        type: String,
        enum: ["not required", "pending", "initiated", "refunded"],
        default: "not required"
    },
    refundRequired: { type: Boolean, default: false },
    refundTriggerSource: { 
        type: String, 
        enum: ['system', 'user_cancelled_order', 'admin_cancelled_order', 'return', 'none'], 
        default: 'none' 
    },
    refundedAt: Date,
    refundAmount: Number,
    paidAt: { type: Date },
    itemsPrice: { type: Number, required: true, default: 0 },
    taxPrice: { type: Number, required: true, default: 0 },
    shippingPrice: { type: Number, required: true, default: 0 },
    
    // --- Coupon Integrations ---
    couponCode: { type: String },
    discountAmount: { type: Number, default: 0 },
    
    totalPrice: { type: Number, required: true, default: 0 },
    orderStatus: { 
        type: String, 
        required: true, 
        enum: ["pending", "processing", "shipped", "out for delivery", "delivered", "cancelled"],
        default: "pending" 
    },
    cancellationReason: { type: String },
    cancellationComment: { type: String },
    refundUpiId: { type: String },
    cancelledBy: { type: String, enum: ["user", "admin"] },
    cancelledAt: { type: Date },
    deliveredAt: Date,
    isStockRestored: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
});

// Indexes
orderSchema.index({ user: 1 });
orderSchema.index({ createdAt: -1 });

export default mongoose.model("Order", orderSchema);

import Razorpay from "razorpay";
import crypto from "crypto";

class RazorpayProvider {
    constructor() {
        if (!process.env.RAZORPAY_API_KEY || !process.env.RAZORPAY_API_SECRET) {
            console.error("RAZORPAY_API_KEY or RAZORPAY_API_SECRET is missing!");
        }
        this.instance = new Razorpay({
            key_id: process.env.RAZORPAY_API_KEY,
            key_secret: process.env.RAZORPAY_API_SECRET,
        });
    }

    async createSession(orderData) {
        try {
            const options = {
                amount: Math.round(orderData.totalPrice * 100), // amount in the smallest currency unit (paise)
                currency: "INR",
                receipt: orderData.orderId,
            };

            const order = await this.instance.orders.create(options);

            return {
                success: true,
                provider: "razorpay",
                razorpayOrderId: order.id,
                amount: order.amount,
                currency: order.currency,
                raw: order
            };
        } catch (error) {
            console.error("[RAZORPAY PROVIDER ERROR]", error);
            return { success: false, error: error.description || error.message };
        }
    }

    verifySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature) {
        const body = razorpayOrderId + "|" + razorpayPaymentId;
        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_API_SECRET)
            .update(body.toString())
            .digest("hex");

        return expectedSignature === razorpaySignature;
    }

    async fetchOrderStatus(orderId) {
        try {
            // In Razorpay, we usually fetch by Razorpay Order ID
            const order = await this.instance.orders.fetch(orderId);
            return {
                success: true,
                status: order.status === "paid" ? "PAID" : order.status.toUpperCase(),
                transactionId: order.id,
                amount: order.amount / 100,
                raw: order
            };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Generic webhook signature verification
    verifyWebhookSignature(headers, body, rawBody) {
        const signature = headers["x-razorpay-signature"];
        const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
        
        if (!signature || !secret) return false;

        const expectedSignature = crypto
            .createHmac("sha256", secret)
            .update(rawBody)
            .digest("hex");

        return expectedSignature === signature;
    }
}

export default new RazorpayProvider();

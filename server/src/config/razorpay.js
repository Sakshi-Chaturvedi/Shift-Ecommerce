import Razorpay from "razorpay";

export const createRazorpayInstance = () => {
    return new Razorpay({
        key_id: process.env.RAZORPAY_API_KEY || "YOUR_RAZORPAY_API_KEY",
        key_secret: process.env.RAZORPAY_API_SECRET || "YOUR_RAZORPAY_API_SECRET",
    });
};

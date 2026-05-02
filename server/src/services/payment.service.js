import { getPaymentProvider } from "../providers/payment/payment.provider.factory.js";

// Initiate Payment Session
export const initiatePaymentSession = async (orderData) => {
    const provider = getPaymentProvider();
    return await provider.createSession(orderData);
};

// Verify Payment Status with Gateway API
export const checkPaymentStatus = async (orderId) => {
    const provider = getPaymentProvider();
    return await provider.fetchOrderStatus(orderId);
};
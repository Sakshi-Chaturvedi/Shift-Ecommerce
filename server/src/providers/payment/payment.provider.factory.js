import razorpayProvider from "./razorpay.provider.js";

const providers = {
    razorpay: razorpayProvider,
};

export const getPaymentProvider = () => {
    // Force razorpay for the new flow
    return razorpayProvider;
};

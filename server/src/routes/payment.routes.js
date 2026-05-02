import express from "express";
import {
    createPaymentOrder,
    verifyPayment,
    handlePaymentFailure,
    getRazorpayApiKey,
} from "../controllers/payment.controller.js";
import { isAuthenticatedUser } from "../middlewares/auth.middleware.js";

import { paymentLimiter } from "../middlewares/rateLimit.middleware.js";

const router = express.Router();

router.use(isAuthenticatedUser);

router.post("/payment/order", paymentLimiter, createPaymentOrder);
router.post("/payment/verify", verifyPayment);
router.post("/payment/failure", handlePaymentFailure);
router.get("/payment/razorpaykey", getRazorpayApiKey);

export default router;
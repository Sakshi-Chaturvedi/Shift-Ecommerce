import catchAsyncError from "../middlewares/catchAsyncError.js";
import Subscriber from "../models/subscriber.model.js";
import { sendSubscriptionEmail } from "../utils/sendEmail.js";
import { ErrorHandler } from "../middlewares/error.middleware.js";

export const subscribe = catchAsyncError(async (req, res, next) => {
    const { email } = req.body;

    if (!email) {
        return next(new ErrorHandler("Email is required", 400));
    }

    // Check for existing subscriber
    const existing = await Subscriber.findOne({ email: email.toLowerCase().trim() });

    if (existing) {
        if (existing.status === "unsubscribed") {
            // Re-activate
            existing.status = "active";
            await existing.save();
            try { await sendSubscriptionEmail(email); } catch (e) { console.error("Email send failed:", e); }
            return res.status(200).json({ success: true, message: "Welcome back! You've been re-subscribed." });
        }
        return res.status(200).json({ success: true, message: "You are already subscribed.", alreadyExists: true });
    }

    // Create new subscriber
    await Subscriber.create({ email });

    // Send confirmation email (non-blocking — don't fail the request if email fails)
    try {
        await sendSubscriptionEmail(email);
    } catch (e) {
        console.error("Confirmation email failed:", e);
    }

    res.status(201).json({ success: true, message: "Thank you for subscribing!" });
});

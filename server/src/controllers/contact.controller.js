import catchAsyncError from "../middlewares/catchAsyncError.js";
import { ErrorHandler } from "../middlewares/error.middleware.js";
import { sendContactEmail } from "../utils/sendEmail.js";

// @desc    Submit a contact form query
// @route   POST /api/v1/contact
// @access  Public
export const submitContactForm = catchAsyncError(async (req, res, next) => {
    const { name, email, phone, subject, message } = req.body;

    if (!name || !email || !message) {
        return next(new ErrorHandler("Please provide name, email, and message.", 400));
    }

    try {
        await sendContactEmail({ name, email, phone, subject, message });

        res.status(200).json({
            success: true,
            message: "Your message has been sent successfully."
        });
    } catch (error) {
        return next(new ErrorHandler("Failed to send your message. Please try again later.", 500));
    }
});

import Joi from "joi";
import { UPI_REGEX } from "../constants/reviewConstants.js";

export const reviewSchema = Joi.object({
    productId: Joi.string().required().messages({
        "string.empty": "Product ID is missing",
    }),
    orderId: Joi.string().required().messages({
        "string.empty": "Order ID is required",
    }),
    upiId: Joi.string().required().pattern(UPI_REGEX).messages({
        "string.empty": "UPI ID is required",
        "string.pattern.base": "Please provide a valid UPI ID (e.g., name@bank)",
    }),
    rating: Joi.number().min(1).max(5).required().messages({
        "number.base": "Rating must be a number",
        "number.min": "Rating must be between 1 and 5",
        "number.max": "Rating must be between 1 and 5",
    }),
    reviewText: Joi.string().required().messages({
        "string.empty": "Review text is required",
    }),
});

import catchAsyncError from "../middlewares/catchAsyncError.js";
import { ErrorHandler } from "../middlewares/error.middleware.js";
import { createReviewService, getProductReviewsService, getMyReviewsService, getAllApprovedReviewsService } from "../services/review.service.js";

import { reviewSchema } from "../validations/review.validation.js";

export const createReview = catchAsyncError(async (req, res, next) => {
    const { error, value } = reviewSchema.validate(req.body);
    if (error) {
        return next(new ErrorHandler(error.details[0].message, 400));
    }

    console.log("Validated Review Data:", value);
    const filePath = req.file ? req.file.path : null;

    const review = await createReviewService(req.user.id, value, filePath);
    console.log("Saved Review Document in DB:", review);

    res.status(201).json({ success: true, message: "Review submitted successfully", data: review });
});

export const getProductReviews = catchAsyncError(async (req, res, next) => {
    if (!req.query.id) {
        return next(new ErrorHandler("Product ID is required", 400));
    }
    const reviews = await getProductReviewsService(req.query.id);

    res.status(200).json({ success: true, message: "Reviews fetched successfully", data: reviews });
});

export const getMyReviews = catchAsyncError(async (req, res, next) => {
    const reviews = await getMyReviewsService(req.user.id);
    res.status(200).json({ success: true, data: reviews });
});

export const getAllApprovedReviews = catchAsyncError(async (req, res, next) => {
    const result = await getAllApprovedReviewsService(req.query);
    res.status(200).json({ success: true, ...result });
});


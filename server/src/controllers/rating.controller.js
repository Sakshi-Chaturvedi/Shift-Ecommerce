import catchAsyncError from "../middlewares/catchAsyncError.js";
import { ErrorHandler } from "../middlewares/error.middleware.js";
import {
    addOrUpdateRatingService,
    getProductRatingsService,
    getRatingSummaryService,
} from "../services/rating.service.js";

export const addOrUpdateRating = catchAsyncError(async (req, res, next) => {
    const { productId, rating, reviewText } = req.body;

    if (!productId) return next(new ErrorHandler("Product ID is required", 400));
    
    if (rating === undefined || rating < 1 || rating > 5) {
        return next(new ErrorHandler("Please provide a valid rating strictly between 1 and 5", 400));
    }

    const ratingDoc = await addOrUpdateRatingService(req.user.id, productId, rating, reviewText);

    res.status(200).json({
        success: true,
        message: "Rating saved successfully",
        data: ratingDoc,
    });
});

export const getProductRatings = catchAsyncError(async (req, res, next) => {
    const { productId } = req.params;
    if (!productId) return next(new ErrorHandler("Product ID is required in URL", 400));

    const ratings = await getProductRatingsService(productId);

    res.status(200).json({
        success: true,
        message: "Ratings fetched successfully",
        data: ratings,
    });
});

export const getRatingSummary = catchAsyncError(async (req, res, next) => {
    const { productId } = req.params;
    if (!productId) return next(new ErrorHandler("Product ID is required in URL", 400));

    const summary = await getRatingSummaryService(productId);

    res.status(200).json({
        success: true,
        message: "Rating summary fetched successfully",
        data: summary,
    });
});

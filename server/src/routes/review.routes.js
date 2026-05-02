import express from "express";
import { createReview, getProductReviews, getMyReviews, getAllApprovedReviews } from "../controllers/review.controller.js";

import { isAuthenticatedUser } from "../middlewares/auth.middleware.js";
import { uploadMedia } from "../middlewares/upload.middleware.js";
import { cacheMiddleware } from "../middlewares/cache.middleware.js";

const router = express.Router();

router.route("/review/new").post(isAuthenticatedUser, uploadMedia, createReview);
router.route("/reviews").get(cacheMiddleware("reviews_product", 120), getProductReviews);
router.route("/reviews/me").get(isAuthenticatedUser, getMyReviews);
router.route("/reviews/approved").get(cacheMiddleware("reviews_approved", 300), getAllApprovedReviews);


export default router;

import express from "express";
import { isAuthenticatedUser } from "../middlewares/auth.middleware.js";
import {
    addOrUpdateRating,
    getProductRatings,
    getRatingSummary,
} from "../controllers/rating.controller.js";

const router = express.Router();

// Protected Upsert
router.post("/ratings", isAuthenticatedUser, addOrUpdateRating);

// Public Fetches
router.get("/products/:productId/ratings", getProductRatings);
router.get("/products/:productId/rating-summary", getRatingSummary);

export default router;

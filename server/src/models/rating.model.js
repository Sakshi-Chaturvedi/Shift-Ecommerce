import mongoose from "mongoose";

const ratingSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        product: {
            type: mongoose.Schema.ObjectId,
            ref: "Product",
            required: true,
            index: true,
        },
        rating: {
            type: Number,
            required: true,
            min: [1, "Rating must be at least 1"],
            max: [5, "Rating cannot exceed 5"],
        },
        reviewText: {
            type: String, // Optional feedback
        },
    },
    { timestamps: true }
);

// Prevent duplicate ratings: 1 user can rate a product strictly only once
ratingSchema.index({ user: 1, product: 1 }, { unique: true });

export default mongoose.model("Rating", ratingSchema);

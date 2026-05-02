import mongoose from "mongoose";

const wishlistSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.ObjectId,
            ref: "User",
            required: true,
            index: true, // Speeds up fetching User's wishlist O(log N)
        },
        product: {
            type: mongoose.Schema.ObjectId,
            ref: "Product",
            required: true,
        },
    },
    { timestamps: true } // Includes createdAt and updatedAt automatically
);

// Prevent resolving duplicates at DB level for (userId + productId) combo
wishlistSchema.index({ user: 1, product: 1 }, { unique: true });

export default mongoose.model("Wishlist", wishlistSchema);

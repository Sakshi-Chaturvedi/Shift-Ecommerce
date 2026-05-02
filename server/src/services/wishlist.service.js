import Wishlist from "../models/wishlist.model.js";
import Product from "../models/product.model.js";
import { ErrorHandler } from "../middlewares/error.middleware.js";

export const addToWishlistService = async (userId, productId) => {
    // 1. Check product existence
    const productExists = await Product.exists({ _id: productId });
    if (!productExists) {
        throw new ErrorHandler("Product does not exist", 404);
    }

    // 2. Check duplicate
    const existing = await Wishlist.findOne({ user: userId, product: productId });
    if (existing) {
        return { alreadyExists: true, item: existing };
    }

    // 3. Add to wishlist
    const wishlistItem = await Wishlist.create({ user: userId, product: productId });
    return { alreadyExists: false, item: wishlistItem };
};

export const getUserWishlistService = async (userId) => {
    // Lean() + Indexing makes this an ultra fast O(log N) read operation
    return await Wishlist.find({ user: userId })
        .sort({ createdAt: -1 }) // Latest first
        .populate("product", "name price images category variants")
        .lean();
};

export const removeFromWishlistService = async (userId, productId) => {
    const deleted = await Wishlist.findOneAndDelete({ user: userId, product: productId });
    if (!deleted) {
        throw new ErrorHandler("Product not found in wishlist", 404);
    }
    return deleted;
};

export const checkWishlistService = async (userId, productId) => {
    const existing = await Wishlist.exists({ user: userId, product: productId });
    return !!existing;
};

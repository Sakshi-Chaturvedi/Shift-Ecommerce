import catchAsyncError from "../middlewares/catchAsyncError.js";
import { ErrorHandler } from "../middlewares/error.middleware.js";
import {
    addToWishlistService,
    getUserWishlistService,
    removeFromWishlistService,
    checkWishlistService,
} from "../services/wishlist.service.js";

export const addToWishlist = catchAsyncError(async (req, res, next) => {
    const { productId } = req.body;
    if (!productId) return next(new ErrorHandler("Product ID is required", 400));

    const result = await addToWishlistService(req.user.id, productId);
    
    if (result.alreadyExists) {
        return res.status(200).json({ 
            success: true, 
            message: "Product is already in your wishlist", 
            data: result.item 
        });
    }

    res.status(201).json({ 
        success: true, 
        message: "Added to wishlist successfully", 
        data: result.item 
    });
});

export const getUserWishlist = catchAsyncError(async (req, res) => {
    const wishlist = await getUserWishlistService(req.user.id);
    
    res.status(200).json({ 
        success: true, 
        message: "Wishlist fetched successfully", 
        data: wishlist 
    });
});

export const removeFromWishlist = catchAsyncError(async (req, res, next) => {
    const { productId } = req.params;
    if (!productId) return next(new ErrorHandler("Product ID is required", 400));

    await removeFromWishlistService(req.user.id, productId);
    
    res.status(200).json({ 
        success: true, 
        message: "Removed from wishlist successfully", 
        data: null 
    });
});

export const checkWishlistStatus = catchAsyncError(async (req, res, next) => {
    const { productId } = req.params;
    if (!productId) return next(new ErrorHandler("Product ID is required", 400));

    if (!productId.match(/^[0-9a-fA-F]{24}$/)) {
        return res.status(200).json({ 
            success: true, 
            message: "Wishlist status checked", 
            data: { isInWishlist: false } 
        });
    }

    const isInWishlist = await checkWishlistService(req.user.id, productId);
    
    res.status(200).json({ 
        success: true, 
        message: "Wishlist status checked", 
        data: { isInWishlist } 
    });
});

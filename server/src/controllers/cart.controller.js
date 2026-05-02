import catchAsyncError from "../middlewares/catchAsyncError.js";
import { ErrorHandler } from "../middlewares/error.middleware.js";
import { addToCartSchema, updateCartItemSchema, removeCartItemSchema } from "../validations/cart.validation.js";
import { getCartService, addToCartService, removeFromCartService, clearCartService, updateQuantityService } from "../services/cart.service.js";

export const getCart = catchAsyncError(async (req, res, next) => {
    const cart = await getCartService(req.user.id);
    res.status(200).json({ success: true, cart });
});

export const addToCart = catchAsyncError(async (req, res, next) => {
    const { error: validationError } = addToCartSchema.validate(req.body);
    if (validationError) {
        return next(new ErrorHandler(validationError.details[0].message, 400));
    }
    
    const cart = await addToCartService(req.user.id, req.body);
    res.status(200).json({ success: true, cart });
});

export const removeFromCart = catchAsyncError(async (req, res, next) => {
    const { error: validationError } = removeCartItemSchema.validate(req.params);
    if (validationError) {
        return next(new ErrorHandler(validationError.details[0].message, 400));
    }
    const cart = await removeFromCartService(req.user.id, req.params.id);
    res.status(200).json({ success: true, cart });
});

export const updateCartItem = catchAsyncError(async (req, res, next) => {
    const { error: validationError } = updateCartItemSchema.validate(req.body);
    if (validationError) {
        return next(new ErrorHandler(validationError.details[0].message, 400));
    }

    const cart = await updateQuantityService(req.user.id, req.body);
    res.status(200).json({ success: true, cart });
});

export const clearCart = catchAsyncError(async (req, res, next) => {
    const cart = await clearCartService(req.user.id);
    res.status(200).json({ success: true, cart });
});

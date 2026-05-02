import Joi from "joi";

export const addToCartSchema = Joi.object({
    productId: Joi.string().required().messages({
        "string.empty": "Product ID is required",
    }),
    quantity: Joi.number().integer().required().messages({
        "number.base": "Quantity must be a number",
    }),
    variantId: Joi.string().required().messages({
        "string.empty": "Variant ID is required",
    }),
    color: Joi.string().required().messages({
        "string.empty": "Color is required",
    }),
    size: Joi.string().required().messages({
        "string.empty": "Size is required",
    }),
});

export const updateCartItemSchema = Joi.object({
    productId: Joi.string().required(),
    variantId: Joi.string().required(),
    size: Joi.string().required(),
    quantity: Joi.number().integer().min(1).required(),
});

export const removeCartItemSchema = Joi.object({
    id: Joi.string().required(),
});

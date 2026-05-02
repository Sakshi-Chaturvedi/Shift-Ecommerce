import Joi from "joi";

// 🧠 Reusable Product Schema Base
const productBaseSchema = {
    name: Joi.string().trim().required().messages({
        "string.empty": "Product name is required",
    }),

    description: Joi.string().required().messages({
        "string.empty": "Product description is required",
    }),

    basePrice: Joi.number().min(0).required().messages({
        "number.base": "Base price must be a number",
        "number.min": "Base price cannot be negative",
    }),

    brand: Joi.string().trim().required().messages({
        "string.empty": "Brand is required",
    }),

    gender: Joi.string().valid("male", "female", "unisex").required().messages({
        "any.only": "Gender must be male, female, or unisex",
        "any.required": "Gender is required"
    }),

    variants: Joi.array().items(
        Joi.object({
            colorName: Joi.string().required(),
            colorCode: Joi.string().required(),
            images: Joi.array().items(
                Joi.object({
                    public_id: Joi.string().required(),
                    url: Joi.string().uri().required(),
                })
            ).optional(),
            sizes: Joi.array().items(
                Joi.object({
                    size: Joi.string().required(),
                    stock: Joi.number().min(0).required()
                })
            ).required().min(1),
            price: Joi.number().optional(),
            sku: Joi.string().optional()
        })
    ).required().min(1),

    category: Joi.string().required().messages({
        "string.empty": "Category is required",
    }),
};

// ✅ Create Single Product Validation (Now Polymorphic: handles object OR array of up to 5)
export const createProductSchema = Joi.alternatives().try(
    Joi.object(productBaseSchema).options({ allowUnknown: false }),
    Joi.array().items(Joi.object(productBaseSchema).options({ allowUnknown: false }))
        .min(1)
        .max(50)
        .messages({
            "array.min": "At least one product is required",
            "array.max": "Maximum 50 products allowed per request",
        })
);

// ✅ Bulk Create Products Validation (Supports wrapped object OR raw array)
export const bulkCreateProductSchema = Joi.alternatives().try(
    Joi.object({
        products: Joi.array()
            .items(Joi.object(productBaseSchema).options({ allowUnknown: false }))
            .min(1)
            .max(50)
            .required()
            .messages({
                "array.min": "At least one product is required for bulk upload",
                "array.max": "Maximum 50 products allowed per request",
                "any.required": "Products array is required",
            }),
    }).options({ allowUnknown: false }),
    Joi.array().items(Joi.object(productBaseSchema).options({ allowUnknown: false }))
        .min(1)
        .max(50)
        .messages({
            "array.min": "At least one product is required",
            "array.max": "Maximum 50 products allowed per request",
        })
);



// ✅ Update Product Validation
export const updateProductSchema = Joi.object({
    name: Joi.string().trim().optional(),

    description: Joi.string().optional(),

    basePrice: Joi.number().min(0).optional(),

    brand: Joi.string().trim().optional(),

    gender: Joi.string().valid("male", "female", "unisex").optional().messages({
        "any.only": "Gender must be male, female, or unisex",
    }),

    variants: Joi.array().items(
        Joi.object({
            _id: Joi.any().optional(),
            colorName: Joi.string().required(),
            colorCode: Joi.string().required(),
            images: Joi.array().items(
                Joi.object({
                    _id: Joi.any().optional(),
                    public_id: Joi.string().required(),
                    url: Joi.string().uri().required(),
                })
            ).optional(),
            sizes: Joi.array().items(
                Joi.object({
                    _id: Joi.any().optional(),
                    size: Joi.string().required(),
                    stock: Joi.number().min(0).required()
                })
            ).required().min(1),
            price: Joi.number().optional(),
            sku: Joi.string().optional()
        })
    ).optional(),

    category: Joi.string().optional(),

    __v: Joi.number().optional(), // Version key for Optimistic Concurrency Control
})
.options({ allowUnknown: false });



// ✅ Add Variant Validation
export const addVariantSchema = Joi.object({
    colorName: Joi.string().required().messages({
        "string.empty": "Color name is required",
    }),
    colorCode: Joi.string().required().messages({
        "string.empty": "Color code is required",
    }),
    sku: Joi.string().required().messages({
        "string.empty": "SKU is required",
    }),
    price: Joi.number().min(0).optional(),
    images: Joi.array().items(
        Joi.object({
            public_id: Joi.string().required(),
            url: Joi.string().uri().required(),
        })
    ).optional(),
    sizes: Joi.array().items(
        Joi.object({
            size: Joi.string().required(),
            stock: Joi.number().min(0).required()
        })
    ).required().min(1).messages({
        "array.min": "At least one size distribution is required",
    }),
}).options({ allowUnknown: false });
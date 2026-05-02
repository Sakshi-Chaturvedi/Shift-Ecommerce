import { uploadFromDisk } from "../utils/cloudinary.js";
import { ErrorHandler } from "../middlewares/error.middleware.js";
import catchAsyncError from "../middlewares/catchAsyncError.js";
import Product from "../models/product.model.js";

export const uploadImages = catchAsyncError(async (req, res, next) => {
    if (!req.files || req.files.length === 0) {
        return next(new ErrorHandler("Please provide images to upload.", 400));
    }

    const uploadPromises = req.files.map((file) => 
        uploadFromDisk(file.path, "products")
    );

    const images = await Promise.all(uploadPromises);

    res.status(200).json({
        success: true,
        images,
    });
});

export const uploadProductImages = catchAsyncError(async (req, res, next) => {
    const { productId, variantId } = req.body;

    // 1. Initial Validation
    if (!productId || !variantId) {
        return next(new ErrorHandler("Please provide a product ID and variant ID", 400));
    }

    if (!req.files || req.files.length === 0) {
        return next(new ErrorHandler("Please provide images to upload.", 400));
    }

    // 2. Fetch Product to get the correct category FIRST
    const product = await Product.findById(productId);
    if (!product) {
        return next(new ErrorHandler("Product not found", 404));
    }

    // 3. Construct folder path reliably from DB categories
    // This removes dependency on client-sent category and ensures folder consistency
    const formattedCategory = product.category.toLowerCase().replace(/\s+/g, '-');
    const folderPath = `products/${formattedCategory}/${productId}`;

    // 4. Perform Uploads
    const uploadPromises = req.files.map((file) => 
        uploadFromDisk(file.path, folderPath)
    );

    const uploadedResults = await Promise.all(uploadPromises);

    // Filter results to only include fields required by Product model schema (public_id and url)
    const imagesToPush = uploadedResults.map(img => ({
        public_id: img.public_id,
        url: img.url
    }));

    // 5. Update Product with new image metadata using $push
    await Product.findOneAndUpdate(
        { _id: productId, "variants._id": variantId },
        {
            $push: {
                "variants.$.images": {
                    $each: imagesToPush
                }
            }
        },
        { new: true, runValidators: true }
    );

    res.status(200).json({
        success: true,
        message: "Images uploaded successfully",
        images: imagesToPush
    });
});


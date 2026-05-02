import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Please enter product name"],
        trim: true,
    },
    description: {
        type: String,
        required: [true, "Please enter product description"],
    },
    basePrice: {
        type: Number,
        required: [true, "Please enter product base price"],
        max: [99999999, "Price cannot exceed 8 digits"],
        index: true,
    },
    brand: {
        type: String,
        required: [true, "Please enter product brand"],
        trim: true,
    },
    gender: {
        type: String,
        enum: ["male", "female", "unisex"],
        required: [true, "Please select a gender for the product"],
    },
    ratings: {
        type: Number,
        default: 0,
    },
    variants: [
        {
            colorName: { type: String, required: true },
            colorCode: { type: String, required: true },
            images: [
                {
                    public_id: { type: String, required: true },
                    url: { type: String, required: true },
                },
            ],
            sizes: [
                {
                    size: { type: String, required: true },
                    stock: { type: Number, required: true, min: 0 },
                },
            ],
            price: { 
                type: Number,
                min: [0, "Price cannot be negative"]
            },
            sku: { 
                type: String, 
                unique: true,
                sparse: true,
                trim: true,
                uppercase: true
            },
        }
    ],
    category: {
        type: String,
        enum: ["Men", "Women", "Unisex", "Accessories"],
        required: [true, "Please select product category"],
        index: true,
    },
    numOfReviews: {
        type: Number,
        default: 0,
    },
    // New Dedicated Rating System Aggregations
    averageRating: {
        type: Number,
        default: 0,
    },
    totalRatings: {
        type: Number,
        default: 0,
    },
    user: {
        type: mongoose.Schema.ObjectId,
        ref: "User",
        required: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

// Indexes
productSchema.index({ name: "text", brand: "text" }); // Compound text index for search
productSchema.index({ createdAt: -1 }); // Descending
productSchema.index({ "variants.sizes.stock": 1 }); // To speed up low stock queries

export default mongoose.model("Product", productSchema);
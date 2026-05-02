import mongoose from "mongoose";
import Product from "../models/product.model.js";
import logger from "./logger.js";

/**
 * Reverse migration: converts any products that still have ObjectId categories
 * back to their string names, then cleans up.
 */
export const seedCategories = async () => {
    try {
        logger.info("Checking for category reverse migration...");

        // Access the raw MongoDB collection to avoid dependency on the deleted Category model
        const categoryCollection = mongoose.connection.db.collection("categories");
        const allCats = await categoryCollection.find({}).toArray();
        
        if (allCats.length === 0) {
            logger.info("No Category documents found in DB. Nothing to reverse-migrate.");
            return;
        }

        const catMap = {};
        allCats.forEach(c => catMap[c._id.toString()] = c.name);

        // Find products whose category looks like an ObjectId (24-char hex string)
        const allProducts = await Product.find().lean();
        let migratedCount = 0;

        for (const product of allProducts) {
            const catVal = product.category?.toString();
            if (!catVal) continue;

            // If it looks like an ObjectId and maps to a known category name
            if (catVal.match(/^[a-f0-9]{24}$/i) && catMap[catVal]) {
                await Product.updateOne(
                    { _id: product._id },
                    { $set: { category: catMap[catVal] } }
                );
                migratedCount++;
            }
        }

        if (migratedCount > 0) {
            logger.info(`Reverse-migrated ${migratedCount} products from ObjectId to string categories.`);
        } else {
            logger.info("All products already use string categories. No migration needed.");
        }

    } catch (err) {
        logger.error("Category reverse migration failed:", err.message);
    }
};

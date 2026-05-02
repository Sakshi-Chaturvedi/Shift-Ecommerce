import "dotenv/config";
import mongoose from "mongoose";
import connectToDB from "../src/config/db.js";
import Product from "../src/models/product.model.js";

async function runMigration() {
  await connectToDB();
  console.log("DB connected");

  try {
    const products = await Product.collection.find({}).toArray();
    let migratedCount = 0;

    for (const prod of products) {
      // Check if it's an old structure product
      if (!prod.variants || prod.variants.length === 0) {
        
        // Skip if there's no images or stock left over (already migrated) and no variants? 
        // We'll migrate anyway if no variants exist.
        
        const defaultImages = Array.isArray(prod.images) ? prod.images : [];
        const defaultStock = typeof prod.stock === "number" ? prod.stock : 0;

        const defaultVariant = {
          colorName: "Default",
          colorCode: "#000000",
          images: defaultImages,
          sizes: [
             {
               size: "Standard",
               stock: defaultStock
             }
          ],
          price: prod.price,
          sku: prod._id.toString().substring(0, 8).toUpperCase() + "-DEF"
        };

        // Update document
        await Product.collection.updateOne(
          { _id: prod._id },
          { 
            $set: { variants: [defaultVariant] },
            $unset: { images: "", stock: "" }
          }
        );
        migratedCount++;
      }
    }
    console.log(`Migrated ${migratedCount} products.`);
    process.exit(0);
  } catch (err) {
    console.error("Migration failed:", err);
    process.exit(1);
  }
}

runMigration();

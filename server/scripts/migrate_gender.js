import "dotenv/config";
import mongoose from "mongoose";
import connectToDB from "../src/config/db.js";
import Product from "../src/models/product.model.js";

async function runMigration() {
  await connectToDB();
  console.log("DB connected");

  try {
    const result = await Product.collection.updateMany(
      { gender: { $exists: false } },
      { $set: { gender: "unisex" } }
    );
    console.log(`Migrated ${result.modifiedCount} products. Matched ${result.matchedCount} products.`);
    process.exit(0);
  } catch (err) {
    console.error("Migration failed:", err);
    process.exit(1);
  }
}

runMigration();

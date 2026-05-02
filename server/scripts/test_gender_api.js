import "dotenv/config";
import mongoose from "mongoose";
import connectToDB from "../src/config/db.js";
import Product from "../src/models/product.model.js";
import User from "../src/models/user.model.js";
import { createProductService, getAllProductsService } from "../src/services/product.service.js";
import { createProductSchema } from "../src/validations/product.validation.js";

async function testGender() {
  await connectToDB();
  console.log("DB connected");

  try {
    const user = await User.findOne({});
    if (!user) {
        console.log("No user found in DB, skipping...");
        return process.exit(0);
    }

    const testProductData = {
        name: "Test Gender Product",
        description: "Testing gender",
        brand: "TestBrand",
        category: "TestCategory",
        basePrice: 1500,
        gender: "female",
        variants: [
            {
               colorName: "Red",
               colorCode: "#FF0000",
               sizes: [
                   { size: "M", stock: 10 }
               ],
               price: 1600
            }
        ]
    };

    console.log("Validating with Joi...");
    const { error } = createProductSchema.validate(testProductData);
    if (error) {
        throw new Error(`Validation failed: ${error.details[0].message}`);
    }

    console.log("Creating Product...");
    const product = await createProductService(testProductData, user._id);
    console.log(`Product created with gender: ${product.gender}`);

    console.log("Fetching products by gender=female...");
    const result = await getAllProductsService({ gender: "female" });
    console.log(`Found ${result.products.length} female products`);
    
    const found = result.products.find(p => p._id.toString() === product._id.toString());
    if(!found) {
        throw new Error("Created product not found in gender filter!");
    } else {
        console.log("SUCCESS: Product found in gender filter.");
    }

    console.log("Cleaning up...");
    await Product.findByIdAndDelete(product._id);
    console.log("✅ Gender API test passed successfully!");
    
    process.exit(0);
  } catch (err) {
    console.error("Test failed:", err.message);
    process.exit(1);
  }
}

testGender();

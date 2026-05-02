import "dotenv/config";
import mongoose from "mongoose";
import connectToDB from "../src/config/db.js";
import Product from "../src/models/product.model.js";
import Cart from "../src/models/cart.model.js";
import Order from "../src/models/order.model.js";
import User from "../src/models/user.model.js";
import { addToCartService, getCartService } from "../src/services/cart.service.js";
import { createOrderService } from "../src/services/order.service.js";
import { createProductService } from "../src/services/product.service.js";

async function testOperations() {
  await connectToDB();
  console.log("DB connected");

  try {
    const user = await User.findOne({});
    if (!user) {
        console.log("No user found in DB, please re-run tests later if needed.");
        return process.exit(0);
    }

    const testProductData = {
        name: "Test Variant Product",
        description: "Testing multi variants",
        brand: "TestBrand",
        category: "TestCategory",
        basePrice: 1500,
        variants: [
            {
               colorName: "Red",
               colorCode: "#FF0000",
               sizes: [
                   { size: "M", stock: 10 },
                   { size: "L", stock: 5 }
               ],
               price: 1600
            },
            {
               colorName: "Blue",
               colorCode: "#0000FF",
               sizes: [
                   { size: "S", stock: 15 }
               ]
            }
        ]
    };

    console.log("Creating Product...");
    const product = await createProductService(testProductData, user._id);
    console.log(`Product created: ${product._id}`);

    const redVariant = product.variants.find(v => v.colorName === "Red");

    console.log("Adding to Cart...");
    const cart = await addToCartService(user._id, {
        productId: product._id,
        variantId: redVariant._id,
        size: "M",
        color: "Red",
        quantity: 2
    });
    console.log(`Added to cart. Cart total price: ${cart.totalPrice}, Items: ${cart.items.length}`);

    const addedItem = cart.items.find(i => i.product.toString() === product._id.toString() && i.size === "M");
    if (!addedItem) throw new Error("Item not correctly added to cart");
    if (addedItem.price !== 1600) throw new Error(`Cart price mismatch. Expected 1600, got ${addedItem.price}`);

    console.log("Creating order...");
    const orderData = {
        shippingInfo: {
            address: "123 Test St", city: "Testville", state: "TS", country: "Testland", pinCode: 123456, phoneNo: 9999999999
        },
        orderItems: [
            {
                product: product._id,
                variantId: redVariant._id,
                name: product.name,
                price: addedItem.price,
                quantity: 2,
                image: addedItem.image || "image.png",
                size: "M",
                color: "Red"
            }
        ],
        user: user._id,
        paymentInfo: { id: `pi_test_${Date.now()}`, status: "succeeded", provider: "razorpay" },
        paymentStatus: "paid",
        itemsPrice: 3200, taxPrice: 0, shippingPrice: 0, totalPrice: 3200, orderStatus: "processing"
    };

    const order = await createOrderService(orderData);
    console.log(`Order created: ${order._id}`);

    const updatedProduct = await Product.findById(product._id);
    const updatedRedVariant = updatedProduct.variants.find(v => v.colorName === "Red");
    const updatedSizeM = updatedRedVariant.sizes.find(s => s.size === "M");

    console.log(`Updated Stock for Red M: ${updatedSizeM.stock}`);
    if (updatedSizeM.stock !== 8) {
        throw new Error(`Stock mismatch. Expected 8, got ${updatedSizeM.stock}`);
    }

    console.log("✅ All variant operations passed successfully!");
    
    await Product.findByIdAndDelete(product._id);
    await Order.findByIdAndDelete(order._id);
    const cartRes = await Cart.findByIdAndUpdate(cart._id, { $pull: { items: { _id: addedItem._id } } });
    if(cartRes) {
        await getCartService(user._id); // resync totals
    }

    process.exit(0);
  } catch (err) {
    console.error("Test failed:", err.message);
    process.exit(1);
  }
}

testOperations();

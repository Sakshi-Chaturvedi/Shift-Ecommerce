import Cart from "../models/cart.model.js";
import Product from "../models/product.model.js";
import { ErrorHandler } from "../middlewares/error.middleware.js";

const calculateTotal = (items) => {
    return items.reduce((acc, item) => acc + item.price * item.quantity, 0);
};

export const getCartService = async (userId) => {
    let cart = await Cart.findOne({ user: userId });
    
    if (!cart) {
        // Use Create and immediately return the document to ensure consistency
        return await Cart.create({ user: userId, items: [], totalPrice: 0 });
    }
    
    // Sync prices efficiently to prevent Stale Price bugs
    if (cart.items.length > 0) {
        const productIds = cart.items.map(i => i.product);
        const currentProducts = await Product.find({ _id: { $in: productIds } }).lean();
        let updated = false;
        
        cart.items.forEach(item => {
            const liveProduct = currentProducts.find(p => String(p._id) === String(item.product));
            if (liveProduct) {
                const liveVariant = liveProduct.variants?.find(v => String(v._id) === String(item.variantId));
                if (liveVariant) {
                    const liveSize = liveVariant.sizes?.find(s => s.size === item.size);
                    const livePrice = liveVariant.price !== undefined ? liveVariant.price : liveProduct.basePrice;
                    const liveStock = liveSize ? liveSize.stock : 0;
                    
                    if (item.price !== livePrice || item.stock !== liveStock || item.name !== liveProduct.name) {
                        item.name = liveProduct.name;
                        item.price = livePrice;
                        item.stock = liveStock;
                        updated = true;
                    }
                } else {
                    // Variant no longer exists
                    if (item.stock !== 0) {
                        item.stock = 0;
                        updated = true;
                    }
                }
            } else {
                // Product no longer exists
                if (item.stock !== 0) {
                    item.stock = 0;
                    updated = true;
                }
            }
        });
        
        if (updated) {
            cart.totalPrice = calculateTotal(cart.items);
            await cart.save();
        }
    }
    return cart;
};

export const addToCartService = async (userId, productData) => {
    const { productId, variantId, size, color } = productData;
    const quantity = Number(productData.quantity);
    
    // 1. Validation
    if (!productId) throw new ErrorHandler("Product ID is required", 400);
    if (!variantId) throw new ErrorHandler("Variant ID is required", 400);
    if (!size) throw new ErrorHandler("Size is required", 400);
    if (isNaN(quantity) || quantity === 0) throw new ErrorHandler("Valid quantity is required", 400);

    // Verify product exists and has stock
    const product = await Product.findById(productId);
    if (!product) {
        throw new ErrorHandler("Product not found", 404);
    }
    
    const variant = product.variants.find(v => v._id.toString() === variantId.toString());
    if (!variant) throw new ErrorHandler("Variant not found", 404);
    
    const sizeData = variant.sizes.find(s => s.size === size);
    if (!sizeData) throw new ErrorHandler("Size not found", 404);

    if (sizeData.stock < quantity) {
        throw new ErrorHandler(`Insufficient stock. Only ${sizeData.stock} items available.`, 400);
    }

    let cart = await getCartService(userId);
    
    // 2. Add or Update Item
    const itemIndex = cart.items.findIndex(p => 
        String(p.product) === String(productId) && 
        String(p.variantId) === String(variantId) && 
        p.size === size
    );

    if (itemIndex > -1) {
        // Update existing item safely
        const newQuantity = Math.max(1, cart.items[itemIndex].quantity + quantity);
        if (newQuantity > sizeData.stock) {
            throw new ErrorHandler(`Cannot add more items. Total would exceed stock (${sizeData.stock}).`, 400);
        }
        cart.items[itemIndex].quantity = newQuantity;
    } else {
        // Add new item
        // Fallback image if product has no variant images
        const image = variant.images && variant.images.length > 0 
            ? variant.images[0].url 
            : "https://via.placeholder.com/150?text=No+Image";

        cart.items.push({
            product: product._id,
            variantId: variant._id,
            color: color || variant.colorName,
            size,
            name: product.name,
            price: variant.price !== undefined ? variant.price : product.basePrice,
            image: image,
            stock: sizeData.stock,
            quantity: quantity,
        });
    }

    // 3. Persist Changes
    cart.totalPrice = calculateTotal(cart.items);
    cart.markModified('items');
    
    try {
        await cart.save();
    } catch (err) {
        if (err.name === 'VersionError') {
            // Re-fetch and retry once if it's a version conflict from concurrent updates
            cart = await Cart.findOne({ user: userId });
            const retryIndex = cart.items.findIndex(p => 
                String(p.product) === String(productId) && 
                String(p.variantId) === String(variantId) && 
                p.size === size
            );
            if (retryIndex > -1) {
                cart.items[retryIndex].quantity = Math.max(1, cart.items[retryIndex].quantity + quantity);
            } else {
                // If the item was removed in the split second, just let it be or throw 404
                throw new ErrorHandler("Cart sync conflict. Please refresh.", 409);
            }
            cart.totalPrice = calculateTotal(cart.items);
            cart.markModified('items');
            await cart.save();
        } else {
            throw err;
        }
    }
    return cart;
};




export const removeFromCartService = async (userId, itemId) => {
    let cart = await getCartService(userId);
    
    // Filtering by cart item's Mongoose generated _id instead of product ID
    cart.items = cart.items.filter(item => 
        String(item._id) !== String(itemId) && 
        String(item.product) !== String(itemId)
    );
    cart.totalPrice = calculateTotal(cart.items);
    
    await cart.save();
    return cart;
};

export const updateQuantityService = async (userId, updateData) => {
    const { productId, variantId, size, quantity } = updateData;
    let cart = await getCartService(userId);

    const itemIndex = cart.items.findIndex(
        p => String(p.product) === String(productId) && 
             String(p.variantId) === String(variantId) && 
             p.size === size
    );

    if (itemIndex === -1) {
        throw new ErrorHandler("Item not found in cart", 404);
    }

    // Verify stock
    const product = await Product.findById(productId);
    const variant = product?.variants?.find(v => String(v._id) === String(variantId));
    const sizeData = variant?.sizes?.find(s => s.size === size);

    if (!sizeData) throw new ErrorHandler("Product size not found", 404);
    if (sizeData.stock < quantity) {
        throw new ErrorHandler(`Insufficient stock. Only ${sizeData.stock} available.`, 400);
    }

    cart.items[itemIndex].quantity = quantity;
    cart.totalPrice = calculateTotal(cart.items);
    
    cart.markModified('items');
    await cart.save();
    return cart;
};

export const clearCartService = async (userId) => {
    let cart = await getCartService(userId);
    cart.items = [];
    cart.totalPrice = 0;
    await cart.save();
    return cart;
};

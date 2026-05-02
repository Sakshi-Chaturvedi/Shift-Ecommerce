import express from "express";
import { isAuthenticatedUser } from "../middlewares/auth.middleware.js";
import { 
    addToWishlist, 
    getUserWishlist, 
    removeFromWishlist, 
    checkWishlistStatus 
} from "../controllers/wishlist.controller.js";

const router = express.Router();

// Protect all routes inherently
router.use(isAuthenticatedUser);

router.post("/wishlist", addToWishlist);
router.get("/wishlist", getUserWishlist);
router.delete("/wishlist/:productId", removeFromWishlist);
router.get("/wishlist/check/:productId", checkWishlistStatus);

export default router;

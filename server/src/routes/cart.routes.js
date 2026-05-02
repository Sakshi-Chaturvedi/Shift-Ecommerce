import express from "express";
import { getCart, addToCart, removeFromCart, clearCart } from "../controllers/cart.controller.js";
import { isAuthenticatedUser } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.use(isAuthenticatedUser); // All cart routes require user authentication

router.route("/cart")
    .get(getCart)
    .post(addToCart)
    .delete(clearCart);

router.route("/cart/:id")
    .delete(removeFromCart);

export default router;

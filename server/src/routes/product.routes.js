import express from "express";
import {
  getAllProducts,
  createProduct,
  bulkCreateProducts,
  updateProduct,
  deleteProduct,
  addVariant,
  getProductDetails,
} from "../controllers/product.controller.js";
import {
  isAuthenticatedUser,
  authorizeRoles,
} from "../middlewares/auth.middleware.js";
import { cacheMiddleware } from "../middlewares/cache.middleware.js";

const router = express.Router();

router.route("/products").get(cacheMiddleware("products", 300), getAllProducts);

router
  .route("/admin/product/new")
  .post(isAuthenticatedUser, authorizeRoles("admin"), createProduct);

router
  .route("/admin/products/bulk")
  .post(isAuthenticatedUser, authorizeRoles("admin"), bulkCreateProducts);

router
  .route("/admin/product/:id")
  .put(isAuthenticatedUser, authorizeRoles("admin"), updateProduct)
  .delete(isAuthenticatedUser, authorizeRoles("admin"), deleteProduct);

router
  .route("/admin/product/:id/variant")
  .post(isAuthenticatedUser, authorizeRoles("admin"), addVariant);

router.route("/product/:id").get(cacheMiddleware("product_details", 600), getProductDetails);

export default router;

import express from "express";
import { isAuthenticatedUser, authorizeRoles } from "../middlewares/auth.middleware.js";
import { uploadProductMedia } from "../middlewares/upload.middleware.js";
import { uploadImages, uploadProductImages } from "../controllers/upload.controller.js";

const router = express.Router();

router.use(isAuthenticatedUser); 

// Admin only endpoints for products
router.post("/upload", authorizeRoles("admin"), uploadProductMedia, uploadImages);
router.post("/upload/product-images", authorizeRoles("admin"), uploadProductMedia, uploadProductImages);

// User review upload endpoint
router.post("/upload/review", uploadProductMedia, uploadImages);

export default router;

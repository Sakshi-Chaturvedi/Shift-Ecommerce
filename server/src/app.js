import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import hpp from "hpp";
import mongoSanitizeMiddleware from "./middlewares/mongoSanitize.middleware.js";
import logger from "./utils/logger.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";
import { globalLimiter } from "./middlewares/rateLimit.middleware.js";
import authRoutes from "./routes/auth.routes.js";
import productRoutes from "./routes/product.routes.js";
import cartRoutes from "./routes/cart.routes.js";
import orderRoutes from "./routes/order.routes.js";
import reviewRoutes from "./routes/review.routes.js";
import uploadRoutes from "./routes/upload.routes.js";
import paymentRoutes from "./routes/payment.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import wishlistRoutes from "./routes/wishlist.routes.js";
import ratingRoutes from "./routes/rating.routes.js";
import couponRoutes from "./routes/coupon.routes.js";
import subscriberRoutes from "./routes/subscriber.routes.js";
import contactRoutes from "./routes/contact.routes.js";


const app = express();

app.use(
    cors({
        origin: [
            process.env.FRONTEND_URL,
            process.env.CLIENT_URL,
            "https://shift-frontend-rose.vercel.app",
            "http://localhost:5173",
            "http://127.0.0.1:5173"
        ].filter(Boolean),
        credentials: true,
    })
);

if (process.env.NODE_ENV === "development") {
    app.use(morgan("dev", { stream: logger.stream }));
} else {
    app.use(morgan("combined", { stream: logger.stream }));
}

app.use(helmet());

app.use("/api", globalLimiter);

app.use(express.json({ 
    limit: "2mb",
    verify: (req, res, buf) => {
        if (req.originalUrl.includes("/webhook")) {
            req.rawBody = buf;
        }
    }
}));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));
app.use(mongoSanitizeMiddleware);
app.use(hpp());
app.use(cookieParser());

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1", productRoutes);
app.use("/api/v1", cartRoutes);
app.use("/api/v1", orderRoutes);
app.use("/api/v1", paymentRoutes);
app.use("/api/v1", reviewRoutes);
app.use("/api/v1", uploadRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1", wishlistRoutes);
app.use("/api/v1", ratingRoutes);
app.use("/api/v1/coupons", couponRoutes);
app.use("/api/v1", subscriberRoutes);
app.use("/api/v1", contactRoutes);


app.get("/health", (req, res) => {
    res.status(200).json({ success: true, message: "Server is healthy 🚀" });
});

app.get("/api/v1/health", (req, res) => {
    res.status(200).json({ success: true, message: "API v1 is healthy 🚀" });
});

app.use(errorMiddleware);

export default app;
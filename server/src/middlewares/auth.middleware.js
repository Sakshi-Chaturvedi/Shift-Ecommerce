import User from "../models/user.model.js";
import catchAsyncError from "./catchAsyncError.js";
import { ErrorHandler } from "./error.middleware.js";
import jwt from "jsonwebtoken";

export const isAuthenticatedUser = catchAsyncError(async (req, res, next) => {
    let token = req.cookies.token;
    if (!token && req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
        token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
        return next(new ErrorHandler("Please login to access this resource", 401));
    }

    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is missing in environment variables!");
    }
    const decodedData = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decodedData.id);

    if (!user) {
        return next(new ErrorHandler("User no longer exists", 401));
    }

    if (user.status === "blocked") {
        return next(new ErrorHandler("This account has been suspended. Please contact support.", 401));
    }

    req.user = user;
    next();
});

export const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {

            return next(
                new ErrorHandler(
                    `Role: ${req.user.role} is not allowed to access this resource`,
                    403
                )
            );
        }
        next();
    };
};


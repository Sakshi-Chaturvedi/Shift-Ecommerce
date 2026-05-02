import User from "../models/user.model.js";
import { ErrorHandler } from "../middlewares/error.middleware.js";
import crypto from "crypto";

export const registerUserService = async (userData) => {
    const { email } = userData;
    const existingUser = await User.findOne({ email });
    if (existingUser) {
        throw new ErrorHandler("Email is already registered", 400);
    }
    const user = await User.create(userData);
    return user;
};

export const loginUserService = async (email, password) => {
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
        throw new ErrorHandler("Invalid email or password", 401);
    }
    const isPasswordMatched = await user.comparePassword(password);
    if (!isPasswordMatched) {
        throw new ErrorHandler("Invalid email or password", 401);
    }
    return user;
};

export const forgotPasswordService = async (email) => {
    const user = await User.findOne({ email });

    if (!user) {
        throw new ErrorHandler("User not found with this email", 404);
    }

    // Get Reset Password Token
    const resetToken = user.getResetPasswordToken();

    await user.save({ validateBeforeSave: false });

    return resetToken;
};

export const resetPasswordService = async (token, password) => {
    // Hash incoming token to match with stored hash
    const resetPasswordToken = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

    const user = await User.findOne({
        resetPasswordToken,
        resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
        throw new ErrorHandler("Reset Password Token is invalid or has been expired", 400);
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    return user;
};

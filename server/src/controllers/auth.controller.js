import catchAsyncError from "../middlewares/catchAsyncError.js";
import User from "../models/user.model.js";
import { registerUserService, loginUserService, forgotPasswordService, resetPasswordService } from "../services/auth.service.js";
import { verifyAndLinkGoogleUser } from "../services/socialAuth.service.js";
import { registerSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema } from "../validations/auth.validation.js";
import { ErrorHandler } from "../middlewares/error.middleware.js";
import { createAdminNotification } from "../services/notification.service.js";
import { sendPasswordResetEmail } from "../utils/sendEmail.js";

const sendToken = (user, statusCode, res, rememberMe = false) => {
    const jwtExpiry = rememberMe ? "30d" : "1d";
    const token = user.getJWTToken(jwtExpiry);

    const options = {
        httpOnly: true,
        secure: true,
        sameSite: "none",
    };

    // Only set a persistent cookie if "Remember Me" is checked
    if (rememberMe) {
        options.expires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    }
    // else: no `expires` = session cookie, cleared when browser closes

    res.status(statusCode).cookie("token", token, options).json({
        success: true,
        user,
        token,
    });
};

export const registerUser = catchAsyncError(async (req, res, next) => {
    const { error } = registerSchema.validate(req.body);
    if (error) {
        return next(new ErrorHandler(error.details[0].message, 400));
    }

    const user = await registerUserService(req.body);

    // ✅ Notify Admin about new user
    createAdminNotification(
        "New User Registered",
        `${user.name} has joined the platform.`,
        "user"
    );

    sendToken(user, 201, res);
});

export const loginUser = catchAsyncError(async (req, res, next) => {
    const { error } = loginSchema.validate(req.body);
    if (error) {
        return next(new ErrorHandler(error.details[0].message, 400));
    }

    const { email, password, rememberMe } = req.body;
    const user = await loginUserService(email, password);
    sendToken(user, 200, res, !!rememberMe);
});

export const logoutUser = catchAsyncError(async (req, res, next) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: true,
        sameSite: "none",
    });

    res.status(200).json({
        success: true,
        message: "Logged Out successfully",
    });
});

export const googleLogin = catchAsyncError(async (req, res, next) => {
    const { token } = req.body;
    if (!token) {
        return next(new ErrorHandler("Google identity token is required", 400));
    }
    
    const user = await verifyAndLinkGoogleUser(token);
    
    // Notify admin if it's a completely new user created just now, 
    // but the service doesn't return that easily. We'll skip notification for briefness 
    // or add it if needed later.

    sendToken(user, 200, res);
});

export const forgotPassword = catchAsyncError(async (req, res, next) => {
    const { error } = forgotPasswordSchema.validate(req.body);
    if (error) {
        return next(new ErrorHandler(error.details[0].message, 400));
    }

    const { email } = req.body;
    const resetToken = await forgotPasswordService(email);

    const resetPasswordUrl = `${process.env.FRONTEND_URL || "https://shift-frontend-rose.vercel.app"}/reset-password/${resetToken}`;

    try {
        await sendPasswordResetEmail(email, resetPasswordUrl);

        res.status(200).json({
            success: true,
            message: `Email sent to: ${email}`,
        });
    } catch (error) {
        const user = await User.findOne({ email });
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        await user.save({ validateBeforeSave: false });

        return next(new ErrorHandler(error.message, 500));
    }
});

export const resetPassword = catchAsyncError(async (req, res, next) => {
    const { error } = resetPasswordSchema.validate(req.body);
    if (error) {
        return next(new ErrorHandler(error.details[0].message, 400));
    }

    const { password } = req.body;
    const { token } = req.params;

    await resetPasswordService(token, password);

    res.status(200).json({
        success: true,
        message: "Password updated successfully",
    });
});

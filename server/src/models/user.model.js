import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: [true, "Name is required"] },
        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            match: [/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/, "Please fill a valid email address"],
        },
        password: {
            type: String,
            required: function() { return !this.authProvider || this.authProvider === 'local'; },
            minLength: [6, "Password must be at least 6 characters"],
            select: false,
        },
        authProvider: {
            type: String,
            enum: ["local", "google"],
            default: "local"
        },
        providerId: {
            type: String
        },
        role: { type: String, enum: ["user", "admin"], default: "user" },
        status: { type: String, enum: ["active", "blocked"], default: "active" },
        avatar: { public_id: String, url: String },
        resetPasswordToken: String,
        resetPasswordExpire: Date,
    },
    { timestamps: true }
);

userSchema.pre("save", async function () {
    if (!this.isModified("password")) {
        return;
    }
    this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.getJWTToken = function (expiresIn) {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is missing in environment variables!");
    }
    return jwt.sign({ id: this._id }, process.env.JWT_SECRET, {
        expiresIn: expiresIn || process.env.JWT_EXPIRE || "7d",
    });
};

userSchema.methods.comparePassword = async function (enteredPassword) {
    if (!this.password) return false;
    return await bcrypt.compare(enteredPassword, this.password);
};

// Generating Password Reset Token
userSchema.methods.getResetPasswordToken = function () {
    // Generating Token
    const resetToken = crypto.randomBytes(20).toString("hex");

    // Hashing and adding resetPasswordToken to userSchema
    this.resetPasswordToken = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");

    // Setting Token Expire Time (30 minutes)
    this.resetPasswordExpire = Date.now() + 30 * 60 * 1000;

    return resetToken;
};


export default mongoose.model("User", userSchema);

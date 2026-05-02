import mongoose from "mongoose";

const subscriberSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/, "Please provide a valid email"],
        },
        status: {
            type: String,
            enum: ["active", "unsubscribed"],
            default: "active",
        },
    },
    { timestamps: true }
);

export default mongoose.model("Subscriber", subscriberSchema);

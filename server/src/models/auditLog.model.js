import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema({
    action: {
        type: String,
        required: true,
        uppercase: true
    },
    admin: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    adminName: String,
    adminEmail: String,
    entityId: {
        type: String,
        required: true
    },
    entityType: {
        type: String,
        required: true,
        enum: ["PRODUCT", "ORDER", "USER", "REVIEW"]
    },
    details: {
        type: mongoose.Schema.Types.Mixed
    },
    ipAddress: String,
    userAgent: String
}, {
    timestamps: true
});

// Adding index for faster querying by time and admin
auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ admin: 1 });
auditLogSchema.index({ entityType: 1 });

export default mongoose.model("AuditLog", auditLogSchema);

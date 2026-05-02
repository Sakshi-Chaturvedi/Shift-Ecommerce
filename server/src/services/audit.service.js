import AuditLog from "../models/auditLog.model.js";

export const createAuditLogAdmin = async (admin, action, entityId, entityType, details = {}, req = null) => {
    try {
        await AuditLog.create({
            admin: admin._id,
            adminName: admin.name,
            adminEmail: admin.email,
            action,
            entityId: entityId.toString(),
            entityType,
            details,
            ipAddress: req ? req.ip : 'N/A',
            userAgent: req ? req.headers['user-agent'] : 'N/A'
        });
    } catch (err) {
        console.error("Audit log creation failed:", err);
        // We don't throw here to avoid breaking the main transaction, 
        // but in a strict system we might.
    }
};

export const getAuditLogsAdmin = async (page = 1, limit = 50, filters = {}) => {
    const skip = (page - 1) * limit;
    
    let query = {};
    if (filters.action) query.action = filters.action;
    if (filters.entityType) query.entityType = filters.entityType;
    if (filters.admin) query.admin = filters.admin;

    const [logs, totalCount] = await Promise.all([
        AuditLog.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate("admin", "name email"),
        AuditLog.countDocuments(query)
    ]);

    return {
        logs,
        totalCount,
        page,
        totalPages: Math.ceil(totalCount / limit)
    };
};

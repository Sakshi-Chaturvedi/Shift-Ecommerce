class ErrorHandler extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;

        Error.captureStackTrace(this, this.constructor);
    }
}

const errorMiddleware = (err, req, res, next) => {
    let error = { ...err };
    error.message = err.message;

    error.statusCode = error.statusCode || 500;
    error.message = error.message || "Internal Server Error";

    // ❌ Wrong MongoDB ObjectId
    if (err.name === "CastError") {
        const message = `Invalid ${err.path}`;
        error = new ErrorHandler(message, 400);
    }

    // ❌ Mongoose validation errors
    if (err.name === "ValidationError") {
        const message = Object.values(err.errors)
            .map((val) => val.message)
            .join(", ");
        error = new ErrorHandler(message, 400);
    }

    // ❌ Duplicate key error
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue)[0];
        const message = `${field} already exists`;
        error = new ErrorHandler(message, 400);
    }

    // ❌ JWT invalid
    if (err.name === "JsonWebTokenError") {
        error = new ErrorHandler("Invalid token, please login again.", 401);
    }

    // ❌ JWT expired
    if (err.name === "TokenExpiredError") {
        error = new ErrorHandler("Token expired, please login again.", 401);
    }

    console.error(`[ERROR] ${error.statusCode} | ${req.method} ${req.originalUrl} - ${error.message}`);

    return res.status(error.statusCode).json({
        success: false,
        message: error.message,
    });
};

export { errorMiddleware, ErrorHandler };
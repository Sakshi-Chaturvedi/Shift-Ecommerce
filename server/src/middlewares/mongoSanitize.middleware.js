import { sanitize } from "express-mongo-sanitize";

/**
 * Express 5 compatible Mongo Sanitize middleware.
 * Standard express-mongo-sanitize (v2.x) attempts to reassign req.query/body/params,
 * which fails in Express 5 due to read-only getters.
 * This middleware mutates the objects safely using the internal sanitize function.
 */
const mongoSanitizeMiddleware = (req, res, next) => {
    if (req.body) {
        sanitize(req.body);
    }
    if (req.query) {
        sanitize(req.query);
    }
    if (req.params) {
        sanitize(req.params);
    }
    next();
};

export default mongoSanitizeMiddleware;

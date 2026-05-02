import { getCachedData, cacheData, generateCacheKey } from "../utils/cache.util.js";
import logger from "../utils/logger.js";

/**
 * Higher-order middleware to handle caching of GET requests.
 * @param {string} prefix - The namespace for the cache (e.g., 'products')
 * @param {number} ttl - Time to live in seconds (default 300)
 */
export const cacheMiddleware = (prefix, ttl = 300) => {
    return async (req, res, next) => {
        // Only cache GET requests
        if (req.method !== "GET") {
            return next();
        }

        const key = generateCacheKey(prefix, {
            ...req.query,
            ...req.params,
            // For coupons, we might want to distinguish between admin and user view
            role: req.user?.role || 'guest'
        });

        try {
            const cachedData = await getCachedData(key);

            if (cachedData) {
                logger.info(`🎯 Cache Hit: ${key}`);
                return res.status(200).json({
                    ...cachedData,
                    fromCache: true
                });
            }

            logger.info(`🔌 Cache MISS: ${key}`);

            // If no cache, intercept res.json to store the result later
            const originalJson = res.json;
            res.json = function (body) {
                // Only cache successful dynamic responses
                if (res.statusCode === 200 && body && body.success !== false) {
                    cacheData(key, body, ttl);
                }
                return originalJson.call(this, body);
            };

            next();
        } catch (error) {
            logger.error(`Cache Middleware Error: ${error.message}`);
            next(); // Fallback to DB on error
        }
    };
};

import redisClient from "../config/redis.js";
import logger from "./logger.js";

/**
 * Cache Utility for handling Redis operations for the caching layer.
 */
export const cacheData = async (key, data, ttl = 300) => {
    try {
        if (!redisClient.isOpen) return;
        await redisClient.set(key, JSON.stringify(data), {
            EX: ttl,
        });
    } catch (error) {
        logger.error(`Redis Set Error: ${error.message}`);
    }
};

export const getCachedData = async (key) => {
    try {
        if (!redisClient.isOpen) return null;
        const data = await redisClient.get(key);
        return data ? JSON.parse(data) : null;
    } catch (error) {
        logger.error(`Redis Get Error: ${error.message}`);
        return null;
    }
};

/**
 * Invalidates cache keys based on a pattern.
 * e.g., "products:*" will delete all product related caches.
 */
export const invalidateCache = async (pattern) => {
    try {
        if (!redisClient.isOpen) return;
        
        // Using scan for better performance than keys() on large datasets
        let cursor = 0;
        const keysToDelete = [];
        
        do {
            const reply = await redisClient.scan(cursor, {
                MATCH: pattern,
                COUNT: 100
            });
            
            cursor = reply.cursor;
            keysToDelete.push(...reply.keys);
        } while (cursor !== 0);

        if (keysToDelete.length > 0) {
            await redisClient.del(keysToDelete);
            logger.info(`♻️ Cache Invalidated for pattern: ${pattern} (${keysToDelete.length} keys)`);
        }
    } catch (error) {
        logger.error(`Redis Invalidation Error: ${error.message}`);
    }
};

/**
 * Helper to generate a consistent cache key from request info
 */
export const generateCacheKey = (prefix, params = {}) => {
    const sortedParams = Object.keys(params)
        .sort()
        .map(key => `${key}=${params[key]}`)
        .join('&');
    
    return `${prefix}:${sortedParams || 'default'}`;
};

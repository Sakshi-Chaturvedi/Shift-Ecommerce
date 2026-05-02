import { createClient } from "redis";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import logger from "../utils/logger.js";

// 1. Force absolute path resolution so .env is always found regardless of where you start the app
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, "../../../.env") }); // Adjusted: src/config is 2 dirs down, but let's just use 2 dirs. Wait, __dirname is src/config. Parent is src. Parent is server. So ../../.env.

// Wait, the correct path is:
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const redisUrl = process.env.REDIS_URL;

if (!redisUrl) {
    logger.warn("⚠️ REDIS_URL is strictly undefined in .env! Defaulting to localhost:6379");
}

// 2. Upstash Cloud Configuration Standard
const redisClient = createClient({
    url: redisUrl || "redis://127.0.0.1:6379",
    socket: {
        // Upstash often requires explicit TLS settings if using rediss://
        tls: redisUrl && redisUrl.startsWith("rediss://"),
        reconnectStrategy: (retries) => {
            if (retries > 10) return new Error("Redis connection limits exceeded");
            return Math.min(retries * 50, 2000);
        }
    }
});

redisClient.on("error", (err) => logger.error(`❌ Redis Client Error: ${err.message}`));

redisClient.on("connect", () => {
    logger.info(`🚀 Redis Connected Successfully to: ${redisUrl ? "Cloud (Upstash)" : "Localhost"}`);
});

// Initialize the connection
(async () => {
    try {
        await redisClient.connect();
    } catch (error) {
        logger.error(`❌ Failed to connect to Redis during startup: ${error.message}`);
    }
})();

export default redisClient;

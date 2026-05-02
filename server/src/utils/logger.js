import winston from "winston";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const { combine, timestamp, printf, colorize, json } = winston.format;

// Format for console (colorized)
const consoleFormat = combine(
    colorize(),
    timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    printf(({ level, message, timestamp }) => {
        return `[${timestamp}] ${level}: ${message}`;
    })
);

// Format for file (JSON)
const fileFormat = combine(
    timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    json()
);

const logger = winston.createLogger({
    level: process.env.NODE_ENV === "production" ? "info" : "debug",
    format: fileFormat,
    transports: [
        // Error logs
        new winston.transports.File({
            filename: path.join(__dirname, "../../logs/error.log"),
            level: "error",
        }),
        // Combined logs
        new winston.transports.File({
            filename: path.join(__dirname, "../../logs/combined.log"),
        }),
    ],
});

// If not in production, also log to console
if (process.env.NODE_ENV !== "production") {
    logger.add(
        new winston.transports.Console({
            format: consoleFormat,
        })
    );
}

// Stream for morgan integration
logger.stream = {
    write: (message) => {
        // Morgan adds a newline, we remove it to keep logs clean
        logger.info(message.substring(0, message.lastIndexOf('\n')));
    },
};

export default logger;
